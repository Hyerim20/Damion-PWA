# 다모임 로컬·외부 데모 실행

## 현재 범위

`compose.preview.yml`은 프론트/Nginx, Spring Boot, MySQL, Redis를 묶은 로컬 검증 환경이다. `compose.public.yml`은 별도 DB·Redis 볼륨과 공개 전용 Nginx를 쓰는 임시 외부 데모 환경이다. 두 환경 모두 기존 `docker-compose.yml` 개발 DB와 분리된다.

브라우저 → `http://localhost:8090` → Nginx → `/api/*`, `/ws`는 backend:8080으로 전달된다. API SSE 응답은 버퍼링하지 않는다. DB·Redis·백엔드에는 호스트 공개 포트가 없으며, 웹 포트도 127.0.0.1에만 바인딩한다.

## 실행

1. Docker를 실행한다.
2. 프로젝트 루트에서 `.env.example`을 `.env`로 복사한다. 각 항목에 `openssl rand -hex 32`로 별도 생성한 값을 넣는다. `.env`는 Git에서 제외된다.
3. 아래 명령으로 빌드하고 실행한다.

```bash
docker compose -f compose.preview.yml config --quiet
docker compose -f compose.preview.yml up -d --build
docker compose -f compose.preview.yml ps
docker compose -f compose.preview.yml logs --tail=100 backend
```

백엔드 시작 로그를 확인한 뒤 `http://localhost:8090`과 `http://localhost:8090/api/health`를 연다. web 시작 자체는 백엔드 준비 완료를 보장하지 않아 시작 직후에는 502가 나올 수 있다.

정지는 `docker compose -f compose.preview.yml stop`, 재시작은 `docker compose -f compose.preview.yml up -d`를 사용한다. `down -v`는 DB 데이터를 삭제하므로 사용하지 않는다. 초기 DB 비밀번호를 나중에 `.env`에서 변경하는 것만으로 이미 만들어진 DB 계정 비밀번호가 바뀌지는 않는다.

## 수동 검증

서버 시작 후 `node scripts/smoke-preview.mjs`로 SPA 경로와 공개 API를 검증한다. `node scripts/verify-capstone.mjs`는 로컬 데모 계정으로 기기별 세션, 선택 로그아웃, 대기열, 역할 권한, 운영 지표를 검증하고 만든 세션을 정리한다.

- 학생·관리자를 서로 다른 브라우저에서 로그인한다.
- 관리자 공지 생성 후 학생 화면에 새로고침 없이 반영되는지 확인한다.
- 학생회 상담 메시지가 양방향으로 전달되는지 확인한다.
- 상세 페이지에서 새로고침해도 화면이 정상 표시되는지 확인한다.
- 스택 정지·재실행 후 생성한 데이터가 남아 있는지 확인한다.
- 브라우저 네트워크 요청이 localhost:8080 대신 현재 접속 주소의 `/api`, `/ws`를 쓰는지 확인한다.

개발 실행은 기존 방식대로 backend:8080과 Vite:5173을 사용한다. Vite가 `/api`, `/ws`를 프록시한다. 별도 API 도메인이 필요한 경우 `VITE_API_BASE_URL`을 설정할 수 있지만 CORS·WebSocket origin 허용도 함께 설정해야 한다.

## 임시 무료 공개

`.env.public`에 서로 다른 무작위 DB/JWT 값을 넣은 뒤 먼저 공개 전용 서버만 로컬에서 검증한다.

```bash
docker compose --env-file .env.public -f compose.public.yml up -d mysql redis backend web
curl http://localhost:8091/api/health
```

검증 후에만 Cloudflare Quick Tunnel을 시작한다.

```bash
docker compose --env-file .env.public -f compose.public.yml up -d tunnel
docker compose --env-file .env.public -f compose.public.yml logs tunnel
```

로그에 출력되는 `https://...trycloudflare.com` 주소를 공유한다. 이 방식은 무료 임시 데모용이며 컴퓨터와 Docker가 켜져 있어야 한다. 주소는 다시 실행하면 바뀔 수 있고 SLA가 없다. 공개 Nginx는 `/admin`, `/api/admin/`, `/actuator/`를 차단하고, 공개 환경은 로컬 DB와 데모 계정을 사용하지 않는다.

공개 주소에서 가입한 회원은 공개 전용 DB에 저장된다. 같은 회원을 관리할 때는 `http://localhost:8092/admin`을 사용한다. 이 관리자 화면은 `127.0.0.1`에만 열리므로 외부에서는 접근할 수 없고, 공개 사용자 사이트와 같은 backend·MySQL을 사용한다. `.env.public`에는 다음 두 값을 설정한다.

```text
PUBLIC_ADMIN_EMAIL=admin@seoultech.ac.kr
PUBLIC_ADMIN_PASSWORD=직접_정한_관리자_비밀번호
```

기존 `http://localhost:8090/admin`은 로컬 개발 DB 관리자라서 공개 주소에서 가입한 회원이 나타나지 않는다.

IntelliJ의 기존 Terminal 탭에서 아래 스크립트를 실행하면 현재 주소를 다시 확인할 수 있다. 별도의 터미널 창은 필요 없다.

```bash
./scripts/show-public-url.sh
```

주소가 만료됐거나 Tunnel 컨테이너를 다시 만들었을 때만 아래 명령으로 새 주소를 발급한다. 스크립트가 `.env.public`의 `PUBLIC_BASE_URL`도 새 주소로 바꾸고 백엔드를 다시 연결한다. 새 주소가 발급되면 예전에 공유한 주소는 사용할 수 없다.

```bash
./scripts/restart-public-tunnel.sh
```

Tunnel을 켜기 전 `node scripts/smoke-public.mjs`로 공개 페이지, 데이터 분리, 관리자/Actuator 차단, 외부 키 기본 비활성 상태를 확인한다.

## 토스페이먼츠 테스트 키

`.env` 또는 `.env.public`에 **주문서형·결제창형 테스트 키**만 넣는다. 라이브 키는 이 프로젝트에서 의도적으로 활성화하지 않는다.

```text
TOSS_CLIENT_KEY=test_gck_...
TOSS_SECRET_KEY=test_gsk_...
```

성공/실패 URL은 프런트가 현재 접속 origin을 사용한다. 서버는 성공 URL 도착만으로 결제를 완료하지 않고 `paymentKey`, 서버 저장 `orderId`, 서버 저장 금액으로 승인 API를 호출한다. 응답이 불명확하면 `UNKNOWN`으로 보존하고 결제 조회 API로 재확인한다.

## 카카오 로그인 키

```text
PUBLIC_BASE_URL=https://실제-접속-주소
KAKAO_CLIENT_ID=REST_API_KEY
KAKAO_CLIENT_SECRET=CLIENT_SECRET
```

카카오 개발자 콘솔의 Redirect URI에 아래 값을 정확히 등록한다.

```text
https://실제-접속-주소/api/auth/kakao/callback
```

Quick Tunnel 주소는 실행할 때마다 바뀔 수 있어 OAuth 콜백 실습에는 불편하다. 카카오·토스를 지속해서 시연할 때는 고정 HTTPS 주소가 있는 무료 호스팅이나 본인 도메인의 Named Tunnel을 사용한다. 카카오 최초 로그인 사용자는 학교 이메일 인증을 마쳐야 신청 기능이 활성화된다.

## 학교 이메일 SMTP

외부 환경은 `EMAIL_DEV_MODE=false`다. `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM`을 설정하기 전에는 인증번호 발송과 신규 가입이 막힌다. 인증번호는 5분간 유효하고 이메일별 1분 발송 제한, 5회 검증 제한이 적용된다.

## 선택 실행: Kafka

기본값은 DB Outbox를 3초마다 직접 처리한다. Kafka 학습·발표가 필요할 때만 다음 오버레이를 추가한다.

```bash
docker compose --env-file .env -f compose.preview.yml -f compose.kafka.yml up -d --build
```

Kafka가 켜지면 Outbox ID만 토픽에 발행하고 소비자가 DB 행을 잠근 뒤 알림을 한 번 처리한다. Kafka를 끄더라도 결제 자체는 DB 트랜잭션과 재처리 작업으로 안전하게 유지된다.

## 운영 전 남은 작업

- 고정 도메인, 실제 호스팅 계정, HTTPS 운영 주소 결정
- SMTP 계정과 카카오·토스 테스트 키 등록
- Flyway 같은 명시적 DB 마이그레이션과 백업/복구 훈련
- 다중 백엔드 인스턴스에서 SSE를 쓸 경우 Redis Pub/Sub 또는 Kafka로 실시간 신호 공유
- 실제 돈을 받기 전 토스 계약, 라이브 키 별도 보관, 환불 정책의 학생회 승인

이 문서는 실행 결과를 대신하지 않는다. 외부 Tunnel은 로컬 공개 전용 스택 검증 후 시작한다.

## 이번 검증 결과 (2026-09-15)

- 프런트 `npm run build`, 백엔드 Gradle `test`와 `bootJar` 성공.
- 백엔드 자동 테스트 13개 통과: 독립 세션/선택 로그아웃, 결제 금액 변조 차단, 승인 타임아웃 복구 상태, 중복 승인 차단, 예약 만료, 환불 경계, 트래픽 모드/복구 히스테리시스, 이벤트 기간 상태 전환, 유·무료 대기자 승급과 한 명 승급 보장.
- 프런트 자동 테스트 9개 통과: 인증 갱신, 신청 기간 경계, 정원 마감 시 대기 신청 전환, 사용자별 챗봇 기록, 이벤트 상태 표시.
- `node scripts/smoke-preview.mjs` 통과: SPA 새로고침 경로, health/events API, 비로그인 사용자 API 차단.
- `node scripts/verify-capstone.mjs` 통과: 서로 다른 로그인 세션, 한 세션만 로그아웃, 정상 모드 대기열 즉시 통과, 학생의 운영 API 차단, 관리자 운영 지표.
- `node scripts/smoke-public.mjs` 통과: 외부 공개 페이지, 공개 DB 분리, 로컬 데모 계정 부재, 관리자/Actuator 차단, 외부 연동 키 기본 비활성.
- Docker 로컬 스택 `8090`과 공개 전용 스택 `8091`에서 MySQL·Redis healthcheck 및 백엔드/웹 실행 확인. Tunnel은 공개 승인 전까지 시작하지 않았다.
