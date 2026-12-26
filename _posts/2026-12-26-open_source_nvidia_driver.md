---
layout: single
title: "AI와 Rust로 만든 오픈소스 NVIDIA 드라이버, nvdriver"
date: 2026-12-26 23:36:00 +0900
categories:
  - ITTalk
---

## AI와 Rust로 만든 오픈소스 NVIDIA 드라이버, `nvdriver`

최근 흥미로운 오픈소스 소식을 들었다.\
AI의 도움을 받아 리버스 엔지니어링하고 100% Rust로 작성한 NVIDIA 커널 드라이버 [`nvdriver`](https://github.com/nvdriver/nvdriver)다.

![](/images/2026/12-26/hero_B_okl_s36.webp)
*100% Rust의 nvidia 드라이버라니!*

리눅스 버전은 2026년 11월 말 GitHub에 공개됐다.\
기존 공식 유저스페이스(`libcuda.so`, `nvidia-smi` 등)를 그대로 올리는 **대체 커널 모듈**이다.\
일부 연산 벤치마크에서 공식 드라이버와 대등하거나 앞서는 결과도 나오기도 했다.\
하지만, 아직 **HDMI/DP 화면 출력은 지원하지 않아** 연산용으로만 쓸 수 있는 **치명적 한계**가 있다.

## 윈도우 버전의 진척도와 깔끔한 구조

내 눈이 간 건 **윈도우용 포크**인 [`nvdriver-windows`](https://github.com/nvdriver/nvdriver-windows)다.\
순수 `#![no_std]` Rust로 작성된 WDDM 미니포트 드라이버(`nvdriver_wddm.sys`)로, **C/C++ 래퍼 코드가 전혀 없다**.

{: .bluebox-pink}
* **장점:**\
INF와 `.sys` 파일 단위로 올라가서 잔여 서비스가 남지 않음.\
설치도 `.msi` 인스톨러를 지원하고, 삭제도 설정이나 `pnputil` 한 줄이면 깔끔함.
* **한계:**\
아직 알파 단계(`v0.3.0`)임.\
GPU 병목 구간 성능은 공식 대비 86~89% 수준이고, 기능 점검 135개 항목 중 92개만 통과한 상태.

## `nvdriver-windows` 로드맵 현황 (2026년 12월 기준)

{: .bluebox-blue}
* **Phase 1 — 기반 구축 및 All-Rust WDK 빌드 인프라**
  * [x] 순수 `#![no_std]` Rust WDDM 미니포트 (`nvdriver_wddm.sys`), Zero C/C++
  * [x] 6/6 커널 안전 검사 통과 (`validate_all.ps1`)
  * [x] 테스트 서명 패키징 및 원클릭 PowerShell / `.msi` 설치기

* **Phase 2 — 실물 GPU 구동, 모니터링, 연산 및 미디어 (RTX 5090 기준)**
  * [x] GSP-RM 라이브 부팅, `nvidia-smi` / NVML 연동, DirectML(D3D12)
  * [x] CUDA 컨텍스트 및 OpenCL 커널 구동
  * [ ] NVENC, NVDEC 및 하드웨어 영상 디코딩 (기능 점검 후 미동작 이슈 해결 중)

* **Phase 3 — 본격 3D 게임 구동 및 공식 드라이버 1:1 벤치마크**
  * [x] 공식 `nvlddmkm.sys` 대비 1:1 벤치마크 공개 (`perf/scoreboard.md`)
  * [ ] GPU 병목 구간 성능 격차 해소
  * [ ] Vulkan 디바이스 생성, DLSS, OpenGL FBO
  * [ ] 장시간 안정성 검증 (hardening plan)

* **Phase 4 — 실물 모니터 출력 및 전 세대 하드웨어 검증**
  * [ ] 베어메탈 HDMI/DP 멀티 모니터 DWM/HDR/VRR 검증
  * [ ] WHQL / EV 정식 코드 서명 경로 구축
  * [ ] Ada, Ampere, Turing, Volta, Pascal, Maxwell 실물 윈도우 검증

## RTX 5070 Ti 테스트와 MainConcept 이슈

내 그래픽카드인 RTX 5070 Ti의 베이스라인 리포트는 이미 등록돼 있다.\
하지만 지금은 **테스트 서명** 모드와 **Secure Boot 해제**가 필수다.\
나중에 MS 정식 서명(WHQL 등)을 달고 나오면 그때 써봐도 늦지 않을 것 같다.

기대했던 [MainConcept HEVC 인코더](https://www.mainconcept.com/ffmpeg)의 RTX 50xx 호환성 문제는 이 드라이버로 해결되지 않는 것 같다.\
`nvdriver`는 **아래쪽 커널 계층만 바꿀 뿐**, 위쪽 user space DLL[^1]은 여전히 **공식 파일**을 쓰기 때문이다.\
MainConcept이 Video Codec SDK 13.x에 맞춰 자체 코드를 수정해야 한다[^2].

## 지켜볼 만한 흐름

엔비디아 공식 진영도 장기적으로 `open-gpu-kernel-modules`를 Rust 기반 `Nova` 드라이버로 대체할 계획이다.\
커뮤니티와 공식 진영 모두 **Rust**[^3]를 택한 셈이다.

이 드라이버는 당장 주력 PC에 올리기엔 이르다.\
그래도 소프트웨어 제한 해제 같은 시도는 꽤 반갑다.\
정식 서명 버전이 나올 때까지 **느긋하게 지켜볼 생각**이다.

## 참고 링크

{: .bluebox-green}
* Linux: [https://github.com/nvdriver/nvdriver](https://github.com/nvdriver/nvdriver)
* Windows: [https://github.com/nvdriver/nvdriver-windows](https://github.com/nvdriver/nvdriver-windows)

[^1]: `nvEncodeAPI64.dll`, `nvcuda64.dll`, `nvml.dll` 등
[^2]: MainConcept에 문의한 결과, RTX 50xx에서 정상 작동하는 새 엔진은 이미 있지만, 라이선스 보호 체계와 암호화가 강하게 묶여 있어 라이브러리만 단순 교체할 수 없고 SDK 재컴파일도 쉽지 않다는 답변을 받았음
[^3]: Rust보다는 AI로 잘 정리한 C의 우세를 기대했던 나에겐 신선한 충격임
