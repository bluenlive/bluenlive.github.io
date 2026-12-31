---
layout: single
title: "아주 빠른 HEIF 이미지 변환기 iTrans HEIF 6.03 업데이트"
date: 2026-12-31 22:47:00 +0900
categories:
  - iDevice
tags: ["ffmpeg"]
---

## 소개 및 다운로드

애플의 iOS 11부터 적용되기 시작한 HEIF는 이제 꽤 널리 확산되었다.\
[윈도우 11에서도 HEIF 확장](https://www.microsoft.com/store/productId/9PMMSR1CGPWG?ocid=pdpshare)을 다운받으면 간단히 볼 수 있고, [반디뷰](https://kr.bandisoft.com/bandiview/)에서도 이를 지원한다.

하지만, 그래도 아직은 **jpeg/png로 변환**해야 하는 경우가 종종 발생한다.

[libheif](https://github.com/strukturag/libheif) 및 [libde265](https://github.com/strukturag/libde265)를 활용해서 **더더욱 빨라진** HEIF→JPEG/PNG 변환기를 공개한다.\
성능 확인 결과 [Windows 11의 HEIF 확장](https://www.microsoft.com/store/productId/9PMMSR1CGPWG?ocid=pdpshare) 및 [HEVC 확장](https://www.microsoft.com/store/productId/9NMZLZ57R3T7?ocid=pdpshare)을 활용하는 기능은 제거했다[^1].\
이와 더불어 초기에 지원했던 `ffmpeg`을 이용한 변환 기능 역시 제거했다.
오픈소스 프로그램만을 활용하며, 다중코어를 활용해 빠르게 변환하는 기존의 기능도 더욱 안정화시켰다.

![](/images/2026/12-31b/iTransHEIF_B_okl_s36_Q.webp)

이 프로그램은 이전 버전과 마찬가지로 HEIF를 jpeg/png로 변환해주며 **성능도 안정성도 더욱 향상되었다**.

{: .bluebox-gray}
1. [libheif](https://github.com/strukturag/libheif) 및 [libde265](https://github.com/strukturag/libde265)를 활용하여 변환하므로 **윈도우 확장을 설치할 필요가 없음**
   - WIC(윈도우 확장)를 이용하는 것보다 읽는 속도가 **더 빠름**
2. **ICC Profile**, **Exif** 등을 모두 제대로 읽어내어 변환
3. 파일의 시간 정보를 Exif와 동일하게 맞춰줌
4. [libjpeg-turbo](https://github.com/libjpeg-turbo/libjpeg-turbo) 및 [zlib-ng](https://github.com/zlib-ng/zlib-ng)이 적용된 [libpng](https://github.com/glennrp/libpng)를 활용하여 아주 빠른 속도로 저장
5. **png 파일에도 Exif 정보를 함께 저장**
6. 깊이 정보가 함께 있는 아이폰/아이패드 사진이라면 **깊이 정보**도 **별도의 파일**로 저장

변환기는 아래 링크에서 다운받을 수 있으며, 별도의 설치 프로그램 따위는 없다.

[](/attachment/2026/12-31b/iTransHEIF_v6.03.rar)
*64bit only*
{: .download}

## 히스토리

{: .bluebox-history}
- 2026.12.31꞉ v6.03
  - 주요 기능 및 성능 개선
    - **HEIF 처리 구조 전면 개편:**
      - ffmpeg 및 WIC 의존성을 제거하고 libheif·libde265 전용 구조로 전환
      - 성능 전면 개선 및 병렬 변환 시 파일/타임스탬프 매칭·스레드 안정성 보강
      - 제한 ICC 프로파일(`rICC`) 및 깊이 맵(Depth) 읽기 지원 추가
    - **이미지 색상·리샘플링·압축 품질 향상:**
      - 내부 리샘플러 최적화로 속도 향상 및 메모리 사용량 절감, 버튼 이미지 축소 계단 현상 개선
      - PNG 저장 시 E-means 양자화 옵션·품질 계산 추가, 기본 압축률(7) 조정 및 16비트 스케일 적용
      - CMYK 색공간(ICC) 자동 변환 보강, 12/16비트(무손실 포함) JPEG 읽기 지원
    - **EXIF·메타데이터 처리 보강:**
      - PNG 주요 청크(eXIf, cICP, mDCV, cLLI, bKGD, tIME 등)·텍스트 인코딩 및 ICC/EXIF 검증 보강
      - 리사이즈·회전 후 구 썸네일 제거, DPI 단위 변환·보존 및 회전 정보 없는 이미지의 Orientation 보존
    - **UI 및 편의성 개선:**
      - 툴팁 고해상도(DPI)·다크 모드 지원 및 중복 표시 수정
      - 260자 이상 긴 경로(UNC) 및 드래그 앤 드롭 지원, 입력란 안내 문구(Cue Banner) 기본 출력, 폭 초과 텍스트 글자 크기 자동 조절
  - 주요 오류 수정
    - EXIF 없는 JPEG 파싱 오류, 중복 태그 HEIF의 EXIF 유실, 태그 수정 시 MakerNote·썸네일 손상 및 GPS 잔존 문제 수정
    - 손상되거나 잘린 PNG·JPEG 처리 시 비정상 종료·충돌 수정
    - JPEG 저장 실패 시 고아 `.exif` 파일 생성 및 집계 오류, 옵션/품질 범위(1~100) 검증 누락 수정
    - 최소화 종료 시 창 위치 손실, 메시지 창 `&` 표시·줄바꿈·활성화 순서 오류, 커서 모양 간섭 수정
  - 내부 어플리케이션 및 라이브러리 업데이트
    - [libjpeg-turbo](https://github.com/libjpeg-turbo/libjpeg-turbo)를 3.2.3-dev로 업데이트(Dec 31, 2026)
    - [libheif](https://github.com/strukturag/libheif): v1.23.7로 업데이트
    - [libde265](https://github.com/strukturag/libde265): v1.1.3으로 업데이트
    - [libpng](https://github.com/pnggroup/libpng)(x64)를 1.8.0.git(Dec 19, 2026 수정사항 반영)으로, [zlib-ng](https://github.com/zlib-ng/zlib-ng)를 2.4.0-rc2(Dec 29, 2026)로 업데이트
    - [FFmpeg](http://ffmpeg.org/download.html)(x64)을 8.1.1\[gyan.dev\]로 업데이트

[^1]: 윈도우 확장 쪽이 많이 느림
