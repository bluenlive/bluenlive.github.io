---
layout: single
#classes: wide
title: "Claude 덕분에 E-means를 ExoQuant에 적용"
date: 2026-12-6 23:31:00 +0900
categories:
  - ITTalk
tags: ["Claude","Code","K-means","E-maens","ExoQuant"]
---

## 들어가며

[libimagequant](https://github.com/ImageOptim/libimagequant), [Exoquant](https://github.com/exoticorn/exoquant-rs)라는 걸출한 라이브러리들이 있다.\
사진을 저장할 때 8비트(256색)로 줄이는 라이브러리들이다.\
이러한 디더링 기법 자체는 오래된 기법이지만, **최대한 true color에 가깝게 보이도록** 해주는 게 이들의 특장점이다.

![image](/images/2026-12-06a/dithering_B_okl_s36_Q.webp)
*ExoQuant는 놀랍게도 256색 이미지임*

libimagequant는 최초 C로 만들어졌으나, v4에 와서 전면적으로 Rust로 재작성되었다.\
exoquant-rs는 이름에서 보다시피 Rust로 개발된 라이브러리다.

이러한 알고리즘들은 필연적으로 **K-means 클러스터링**을 사용한다.\
그런데, 최근 [E-means라는 클러스터링을 메타에서 발표](https://e-means.github.io/)했다.\
K-means보다 훨씬 적은 반복으로 더 좋은 결과를 낸다고 한다.

같은 알고리즘이니 exoquant-rs 등에서도 사용할 수 있을 것 같았다.\
하지만, 문제는 **Rust도 모르고**, [공개된 파이썬 소스](https://github.com/facebookresearch/faiss/tree/main/contrib/e_means)를 **어떻게 변환할지도 모른다는 거**…

## 1. E-means란

### 기존의 K-means가 하는 일

256색 팔레트를 만드는 과정은 이렇다.

{: .bluebox-blue}
1. 이미지의 색을 모아 히스토그램을 만든다.
2. median cut 같은 방법으로 초기 팔레트를 만든다.
3. K-means로 팔레트를 다듬는다.
   - 모든 색을 돌면서 가장 가까운 팔레트에 배정
   - 배정된 색의 평균으로 팔레트를 조정
   - 다시 첫 단계로 돌아감 (ExoQuant는 기존에 16회 반복했음)

### E-means가 다른 점 (Claude Code가 써 준 내용, 이거 뭔 소리임?)

근거 논문은 이거다.

- ["e-means: outperforming k-means (in one-tenth the epochs)"](https://arxiv.org/abs/2611.09501?utm_source=pytorchkr&ref=pytorchkr)

핵심은 세 가지다.

- **미니배치**: 전체를 한 번에 훑지 않는다. 섞은 뒤 4096개씩 나눠서 조금씩 갱신한다.
- **감쇠 누적**: 팔레트 색마다 가중치 합 $$N$$과 색 합 $$S$$를 들고 다닌다. 새 배치가 올 때마다 예전 값은 조금씩 잊는다.
- **코사인 학습률**: 처음엔 크게 움직이고, 끝으로 갈수록 작게 움직인다.

갱신식은 이렇다.
$$n$$과 $$s$$는 이번 배치에서 그 팔레트 색에 배정된 가중치 합과 색 합이다.

$$
N \leftarrow (1-\alpha)N + \alpha n, \qquad S \leftarrow (1-\alpha)S + \alpha s
$$

$$
\alpha(t) = \alpha_0 \left( 0.1 + 0.9 \cdot \frac{1 + \cos(\pi t / M)}{2} \right)
$$

팔레트 색은 $$S / N$$이다.\
$$t$$는 지금까지 처리한 배치 수, $$M$$은 전체 배치 수다.\
전체를 한 바퀴 도는 단위를 epoch라고 부른다.

```mermaid
flowchart TD
    A[초기 팔레트] --> B[히스토그램 셔플]
    B --> C[4096개 배치 꺼내기]
    C --> D[배치 안의 색마다 가장 가까운 팔레트 색 찾기]
    D --> E["학습률 α(t)로 N, S 감쇠 갱신"]
    E --> F{epoch 끝?}
    F -- 아니오 --> C
    F -- 예 --> G{마지막 epoch?}
    G -- 아니오 --> B
    G -- 예 --> H[배정된 색 평균으로 최종 팔레트]
```

### 참고할 점

이 논문에서 얘기하는 `1/10 epoch`는 GPU에서 다루는 고차원 벡터에서의 얘기다.\
이미지의 팔레트는 4차원(RGBA)에서 동작하기 때문에 커다란 향상까지는 없다.

## 2. Rust를 모르는 내가 적용한 과정

**Claude Code**에게 맡겼다.\
내가 정한 원칙은 이것뿐이었다.

{: .bluebox-blue}
- 기존 함수는 시그니처도, 결과도 바뀌면 안 된다.
- E-means는 선택 옵션으로만 넣는다.

Claude Code가 한 일은 이렇다.

{: .bluebox-gray}
1. 논문 알고리즘을 Rust로 새로 구현.\
(공식 구현(FAISS, Python/GPU)을 옮긴 게 아님)
2. exoquant_rs에는 `EMeans` 옵티마이저를 추가.
3. libimagequant에는 `PaletteRefinement` 옵션을 추가.
4. .h 헤더에 `_ex` 함수 세 개를 추가.\
(기존 함수는 내부에서 `_ex`를 K-means로 호출)
5. libimagequant 기본 설정의 출력이 원본과 바이트 단위로 같은지 확인.

## 3. 테스트 결과

{: .bluebox-blue}
- 이미지: 32장, 모두 4000×3000의 휴대전화 사진들
- 출력: WebP, 8비트 양자화 후 저장
- 환경: Ryzen 9700X, 48GiB
- 시간은 파일당 양자화에 걸린 시간 (디더링, 리매핑까지 포함)

### libimagequant

| 방식 | 평균 / 최대 | PSNR | PSNR-HVS-M | SSIM | 최저 PSNR |
| --- | --- | --- | --- | --- | --- |
| K-means | 1420 / 1779ms | 38.16dB | 36.28dB | 0.9681 | 35.11dB |
| E-means | 1332 / 1674ms | 38.33dB | 36.61dB | 0.9661 | 35.22dB |

### ExoQuant

| 방식 | 평균 / 최대 | PSNR | PSNR-HVS-M | SSIM | 최저 PSNR |
| --- | --- | --- | --- | --- | --- |
| K-means 16회 | 3326 / 5002ms | 38.34dB | 37.48dB | 0.9664 | 35.05dB |
| E-means 16 epoch | 4308 / 7051ms | 38.41dB | 37.70dB | 0.9649 | 35.13dB |
| E-means 3 epoch | 2697 / 3891ms | 38.36dB | 37.65dB | 0.9641 | 35.08dB |

### 정리

- libimagequant는 E-means가 6% 빠르고, PSNR은 0.17dB 오름.
- ExoQuant는 E-means 3 epoch가 K-means 16회보다 19% 빠름.\
PSNR은 거의 같고, PSNR-HVS-M은 0.17dB 높음.
- SSIM은 두 엔진 모두 0.002 정도 내려가나, 눈에 보이는 정도는 아님.

## 마치며

바야흐로 **대 AI의 시대**다.\
상세한 문법을 모르더라도, 개념을 이해하고 용도가 정확하기만 하면 충분하다.

나는 여전히 Rust 코드를 한 줄도 직접 짜지 못한다.\
하지만, 알고리즘의 원리를 이해하고 있으며, 기존의 기능을 해치지 않는 선에서 어떻게 적용할지 방향을 잡을 수 있었다.\
그러자, **구현과 검증**은 **AI의 몫**으로 남길 수 있었다.

---

덧1. 향후 본 블로그에서 배포하는 프로그램은 **ExoQuant + E-means**를 적용할 예정\
덧2. **libimagequant**는 **GPL v3** 라이선스를 따르기 때문에 **소스 공개 의무**가 있어 **테스트 목적**으로만 사용함
