---
layout: single
title: "사진 정리 툴 FPO(Family Photo Organizer) 11.01 업데이트"
date: 2026-12-31 23:5:00 +0900
categories:
  - MyProgram
---

이제 DSLR 이외의 수많은 장비들이 카메라의 자리를 대신하고 있다.  
이러다보니, 여행을 가서 찍은 사진을 모아보면 의외로 **정리가 쉽지 않다**.

온라인/모바일 환경에선 정렬을 **Exif 촬영일자 순**으로 하는 경우가 많다.  
그런데, PC에선 **파일명 순**인 경우가 일반적이다.  
이런 식이다보니 촬영시간 순서는 알기 힘들고 **카메라 기종 순**으로 파일을 보게 되는 경우가 대부분이다.

![](/images/2026/06-24/pics1_B_Q.webp)
*피쳐폰 - 똑딱이 - 작티 순 정렬...*

FPO는 HEIF/JPEG의 Exif 정보 중 촬영일자 정보를 읽어 **파일명을 수정**하고, 최대한 **파일 크기를 줄여준다**.  
[mozjpeg](https://github.com/mozilla/mozjpeg/)를 활용해서 파일 크기를 더 줄이고, 추가로 **resample**을 적용해서 사진 크기도 축소시켜준다.  
또한, 사진과 함께 저장된 PNG, WebP, avi, mp4 등의 다양한 미디어 자료들도 함께 파일명을 수정해준다.

![](/images/2026/06-24/pics2_B_Q.webp)
*촬영날짜/시간 순 정렬 완료!*

이 프로그램의 상세한 기능은 아래와 같다.

{: .bluebox-gray}
- **멀티코어 환경에서 이미지를 동시에 변환**(v5.1a부터)
- Exif에 기록된 촬영일자 순으로 파일명 수정
  - Exif 정보가 없는 경우 파일 날짜 활용
- Exif의 날짜 정보 활용
  - Exif 날짜를 촬영일자로 수정
  - 파일 날짜를 Exif 날짜로 변경
  - 사용자 선택시 파일명에서 날짜 및 시간 추출도 가능
- 텍스트 데이터를 통한 Exif 생성
- JPEG 외에 PNG / GIF / WebP / MKV / MP4 / MOV / AVI까지 파일명 수정하며,  
PNG / WebP / MP4 / MOV / MKV는 파일 내에 태깅된 날짜 정보 활용함
- 사용자가 선택하면 PNG를 JPEG로 변환 가능
- PNG/JPEG 재압축 및 리샘플링
  - 리샘플링 시 sRGB, Linear, Oklab 색공간 선택 가능
- jpeg 라이브러리로 [mozjpeg](https://github.com/mozilla/mozjpeg/) 사용
- 유니코드 완벽 지원

![](/images/2026/12-31c/FPO_B_okl_s36_Q.webp)

이 프로그램은 아래 링크에서 다운받을 수 있다.

[](/attachment/2026/12-31c/FPO_v11.01.rar)
*64bit only*
{: .download}

## 히스토리

{: .bluebox-history}
- 2026.12.31꞉ v11.01
  - 주요 기능 및 성능 개선
    - **전체 성능 고속화 및 HEIF 처리 최적화:**
      - 전체적인 처리 성능 고속화 및 느린 WIC 의존성 제거(libheif·libde265 전용)
      - 리샘플러 감마 변환 최적화(변환표 적용), AVX-512 제거·SSE2 전환 및 투명 경계 색 오차 수정
      - 버튼 이미지 축소 시 계단 현상(앨리어싱) 개선
    - **이미지 포맷·색상·메타데이터 처리 보강:**
      - 제한 ICC 프로파일(`rICC`) 지원, PNG 임의 이름의 `iCCP` 읽기 및 `PLTE` 앞 배치(sRGB 충돌 제거)
      - PNG 주요 청크(eXIf, cICP, mDCV, cLLI, bKGD, tIME 등)·텍스트 인코딩 및 16비트 스케일 적용
      - CMYK→RGB 변환 후 sRGB ICCP 갱신, 12/16비트(무손실 포함) JPEG 읽기 지원
      - 확장자 우선 포맷 판별 및 읽기 전용 복사본 속성 선제 해제
    - **파서 안정성 및 UI·편의성 개선:**
      - MP4/MKV/WebP/HEIF 파서 경계·오버플로·쓰기 검증 보강
      - 툴팁 고해상도(DPI)·다크 모드 지원 및 중복 표시 수정
      - 260자 이상 긴 경로(UNC) 및 드래그 앤 드롭 지원, 폭 초과 텍스트 글자 크기 자동 조절
  - 주요 오류 수정
    - JPEG 단순 복사 시 EXIF 설정·예외 규칙 미반영 및 PNG/HEIF→JPEG 변환 시 경로·ICCP·이중 재기록 오류 수정
    - 파일명 날짜 UTC 오프셋(자정~09시 24시간 오차), 날짜 유효성, 비율 Crop Y좌표, 흑백 JPEG 회전 오류 수정
    - 중복 태그 HEIF의 EXIF 유실, 태그 수정 시 MakerNote·썸네일 손상 및 GPS 잔존, 손상된 PNG·JPEG 처리 시 비정상 종료 수정
    - JPEG 탭 툴팁·해상도 스핀(9096 오타), EXIF 직접 입력 창(조리개·날짜·플래시) 오류 수정
    - 작업 중 창 닫기 차단, 최소화 종료 시 창 위치 보존, 중복 실행 오판 및 창 복원·메시지 창(`&` 표시·줄바꿈·활성화) 오류 수정
  - 라이브러리 업데이트
    - [libheif](https://github.com/strukturag/libheif): v1.23.7로 업데이트
    - [libde265](https://github.com/strukturag/libde265): v1.1.3으로 업데이트
    - [libpng](https://github.com/pnggroup/libpng)(x64)를 1.8.0.git(Dec 19, 2026 반영)으로, [zlib-ng](https://github.com/zlib-ng/zlib-ng)를 2.4.0-rc2(Dec 29, 2026)로 업데이트
