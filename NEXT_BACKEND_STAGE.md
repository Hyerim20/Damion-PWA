# 다음 Backend 단계

프론트 인터랙션은 현재 실제로 동작하고 브라우저에 영속됩니다. 다음 구현에서는 동일 UX를 유지한 채 아래 상태를 서버 Source of Truth로 이전합니다.

## 1. 인증
- USER 테이블 확정
- POST /api/auth/signup
- POST /api/auth/login
- POST /api/auth/reissue
- 이메일 6자리 인증 Redis TTL 5분
- Kakao OAuth2 최초 로그인 추가정보 입력

## 2. 사용자 행동 영속화
- PARTICIPATION
- FAVORITE
- REFUND
- NOTIFICATION
- CHAT_CONVERSATION
- CHAT_MESSAGE
- INQUIRY

프론트 `AppStateContext` 함수 시그니처는 유지하고 내부 구현만 API 호출로 교체할 수 있도록 구성했습니다.

## 3. 관리자 CRUD 자동 연동
이벤트/설문 생성·수정·삭제 트랜잭션에서 CALENDAR_ITEM을 동시에 생성/수정/삭제합니다.

## 4. 실시간 상담
- 1차: 3~5초 polling 또는 SSE
- 최종: WebSocket(STOMP) 검토
- 학생회 답변 시 NOTIFICATION 레코드 생성

## 5. 결제/Rule
- Redis Idempotency Key
- TossPayments approve/cancel
- Refund Rule Engine
- 이벤트 정원 Redis distributed lock
