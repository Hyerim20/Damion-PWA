# DAMOIM Server Stage 3–5

로컬/외부 데모 실행과 키 설정: [DEPLOYMENT_PREVIEW.md](DEPLOYMENT_PREVIEW.md).

결제 안정성, 트래픽 대응, Kafka 선택 구조와 발표 포인트: [CAPSTONE_ARCHITECTURE.md](CAPSTONE_ARCHITECTURE.md).

Notion 제출용 프로젝트 정리: [NOTION_PROJECT_STATUS.md](NOTION_PROJECT_STATUS.md).

시스템 구성도: [docs/presentation/damoim-architecture.png](docs/presentation/damoim-architecture.png).

UX/UI 콘셉트 시안: [docs/design/damoim-concept.png](docs/design/damoim-concept.png).

이 버전은 Stage 2 관리자 CRUD를 기반으로 실시간 학생회 상담(WebSocket/STOMP), 사용자 실시간 알림(SSE), 설문 응답 MySQL 저장, Redis 이벤트 신청 분산락을 추가한 통합본입니다.

자세한 변경사항은 `STAGE3_5_REALTIME_SERVER.md`, 다음 단계는 `NEXT_STAGE.md`를 확인하세요.

# DAMOIM PWA — Server Stage 2

이번 버전은 `서버 연동 1단계 + DB 스키마 수정`을 기준으로 관리자 CRUD와 반응형 관리자 메뉴를 실제 동작하도록 확장한 버전이다.

상세 변경 내용은 `STAGE2_ADMIN_CRUD.md`를 확인한다.

## 실행

1. Docker

이전 버전의 `damoim-mysql`, `damoim-redis` 컨테이너가 이미 실행 중이라면 처음 한 번만 정리한다.
```bash
docker rm -f damoim-mysql damoim-redis 2>/dev/null || true
```

그 다음부터는 모든 다모임 버전이 같은 Compose project/volume 이름을 사용한다.
```bash
docker compose up -d
```

`docker compose down -v`는 개발 DB 데이터를 지우므로 사용하지 않는다.

2. IntelliJ에서 `backend/src/main/java/com/damoim/DamoimApplication.java` 실행

3. Backend 확인
```text
http://localhost:8080/api/health
```

4. Frontend
```bash
cd frontend
npm install
npm run dev
```

5. 접속
```text
사용자: http://localhost:5173
관리자: http://localhost:5173/admin/login
```

## 개발 계정

사용자
```text
damoim@seoultech.ac.kr
damoim1234
```

관리자
```text
admin@seoultech.ac.kr
admin1234
```

## 반응형 관리자 메뉴 테스트
브라우저 폭을 900px 이하로 줄이면 상단 왼쪽 햄버거 메뉴가 나타난다. 클릭하면 전체 관리자 메뉴 Drawer가 열린다.

## Stage 5 관리자↔사용자 전체 핵심 데이터 동기화
이번 버전의 핵심 연동 범위와 테스트 시나리오는 `STAGE5_FULL_SYNC.md`, `FULL_SYNC_MATRIX.md`를 확인하세요.
