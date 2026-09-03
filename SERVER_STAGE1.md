# 서버 연동 1단계 완료 내용

이 버전은 기존 React `localStorage` 데모 상태 중 **인증/사용자 활동/회비 인증/사용자 알림/관리자 핵심 집계**를 Spring Boot + MySQL + Redis 상태로 이전한 첫 서버 연동 버전입니다.

## 실제 DB/Redis에 저장되는 기능

- USER
- 이메일 6자리 인증 코드 Redis TTL 5분
- 이메일 인증 완료 Redis TTL 30분
- BCrypt 비밀번호
- JWT Access Token 30분
- Redis Refresh Token 14일
- 로그인 / 로그아웃 / 토큰 재발급
- 사용자 프로필
- 회비 CSV → FeePayer DB
- CSV 업로드 후 가입자 학번+이름+전화번호 자동 매칭
- Favorite
- Participation
- 이벤트 신청/취소 상태
- Notification
- 미읽음 알림 최신 5개 조회 API
- 관리자 Dashboard 핵심 KPI DB 집계

## 개발용 이메일 인증

아직 Gmail SMTP API 정보를 받지 않은 단계입니다.

`POST /api/auth/email/send-code` 호출 시 인증번호는:

1. Spring Boot 콘솔 `[DAMOIM DEV EMAIL]` 로그
2. 응답의 `devCode`

두 곳에서 확인할 수 있습니다.

SMTP 연동 시 `EMAIL_DEV_MODE=false`로 변경하고 실제 발송 Service를 연결합니다.

## 개발용 계정

### 학생
- 이메일: `damoim@seoultech.ac.kr`
- 비밀번호: `damoim1234`

### 관리자
- 이메일: `admin@seoultech.ac.kr`
- 비밀번호: `admin1234`
- URL: `http://localhost:5173/admin/login`

## 새 테이블

- `users`
- `participations`
- `favorites`
- `notifications`

기존:
- `events`
- `notices`
- `calendar_items`
- `surveys`
- `spending_items`
- `fee_payers`

## 주요 API

### Auth
- `POST /api/auth/email/send-code`
- `POST /api/auth/email/verify-code`
- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/auth/reissue`
- `POST /api/auth/logout`

### User
- `GET /api/users/me`
- `PUT /api/users/me`

### Activity
- `GET /api/participations/me`
- `POST /api/participations/events/{eventId}`
- `POST /api/participations/events/{eventId}/cancel`
- `GET /api/favorites`
- `POST /api/favorites/{eventId}/toggle`

### Notification
- `GET /api/notifications`
- `GET /api/notifications/unread-preview`
- `GET /api/notifications/unread-count`
- `PATCH /api/notifications/{id}/read`
- `PATCH /api/notifications/read-all`

### Admin
- `GET /api/admin/dashboard`
- `GET /api/admin/fee-payers`
- `PATCH /api/admin/fee-payers/{id}`
- `POST /api/admin/fee-payers/upload`

## 아직 서버 이전 전인 상태

다음 기능은 UI는 동작하지만 아직 React 상태를 사용하는 부분이 남아 있습니다.

- 관리자 Event / Notice / Survey / Calendar CRUD의 프론트 호출
- Spending 관리자 CRUD
- Inquiry / Chat DB
- 관리자 Notification DB
- SurveyResponse
- Refund Rule Engine
- TossPayments
- AI LLM API
- SSE/WebSocket 실시간 전달

`NEXT_STAGE.md` 순서대로 이어갑니다.
