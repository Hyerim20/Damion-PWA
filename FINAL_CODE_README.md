# 다모임 최종 코드 위치

현재 실제 공개 서버에 적용되는 원본 프로젝트는 이 폴더 `Damoim-PWA-server-stage5-full-sync`입니다.
IntelliJ에서는 이 폴더 자체를 `File > Open`으로 여세요. 이전에 받은 `Damoim-PWA-capstone-complete 2`는 별도 복사본이므로 이 원본의 최신 수정이 자동 반영되지 않습니다.

`Damoim-PWA-final-2026-09-21.zip`은 이 원본의 소스코드 전달용 압축본입니다. `.env`, `.env.public`처럼 비밀번호와 API 키가 들어갈 수 있는 파일, Git 이력, 빌드 결과물은 포함하지 않습니다. 원본의 `.env.public`은 이 컴퓨터에만 보관하세요.

공개 서버의 새 임시 URL이 필요할 때는 이 폴더에서 다음 명령을 실행합니다.

```bash
./scripts/restart-public-tunnel.sh
```

실행과 배포에 필요한 설정은 `DEPLOYMENT_PREVIEW.md`, 기능 구조는 `CAPSTONE_ARCHITECTURE.md`를 참고하세요.
