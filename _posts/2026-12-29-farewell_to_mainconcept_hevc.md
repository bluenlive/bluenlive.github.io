---
layout: single
title: "MainConcept HEVC Encoder 사실상 종료"
date: 2026-12-29 22:30:00 +0900
categories:
  - ITTalk
---

RTX 4070 Super에서 사용하던 [MainConcept HEVC 인코더](https://www.mainconcept.com/ffmpeg)가 RTX 5070 Ti로 교체한 뒤부터 동작하지 않았다.\
NVENC-driven과 NVENC-hybrid 모드에서 **CUDA_ERROR_NO_BINARY_FOR_GPU** 오류가 발생하며 인코딩이 시작되지 않았다.

2026년 1월 지원팀에 문의해 받은 답변에 따르면 원인은 하위 HEVC 인코더 엔진(libmc_enc_hevc.so)에 있었다.\
해당 라이브러리가 RTX 50xx 시리즈를 지원하지 않는 **구형 Nvidia SDK로 오래전에 컴파일**되었기 때문이다.

당시의 설명은 좀 더 구체적으로는 아래와 같았다.

{: .bluebox-blue}
- RTX 50xx에서 정상 작동하는 새 엔진은 이미 확보되어 있음
- 라이선스 보호 체계와 암호화가 강하게 결합되어 있음\
이에 따라 라이브러리만 교체하거나 SDK를 간단히 재컴파일하기 어려움

당시 선택지는 **기약 없는** 새 릴리스를 기다리거나 **환불**을 받는 것뿐이었다.\
난 오랫동안 잘 써온 도구라 환불 대신 업데이트를 기다리기로 했다.

약 11개월이 지난 며칠 전, 진행 상황을 다시 확인했다.\
실망스럽게도 업데이트는 없다는 최종 답변을 받았다.

![](/images/2026/12-29/mc_hevc_B_okl_s36_Q.webp)

> 일반 사용자용 FFmpeg 플러그인 배포가 중단되어 3.3 버전 이후 추가 릴리즈는 나오지 않음
{: .quote}

공식 입장에 따르면 FFmpeg 4.0 출시 이후 관련 제품군은 단독 판매 제품이 아닌 **고객 맞춤형 프로젝트 및 솔루션용 기술 포트폴리오**로 전환되었다.

오래 손에 익었던 인코딩 도구지만 이제는 여기서 마침표를 찍게 되었다.
