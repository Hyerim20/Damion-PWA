# DAMOIM Stage 3–5: 실시간 상담 + SSE 알림 + 설문 DB + Redis 분산락

이번 버전은 쉬운 단계를 묶고, 서로 연결되는 기능은 한 번에 구현했다.

## 1. 학생회 상담: MySQL + WebSocket(STOMP)
- `chat_conversations`, `chat_messages` 테이블 추가
- 사용자 상담 생성/조회 REST API
- 관리자 전체 상담 조회 REST API
- `/ws` STOMP WebSocket endpoint
- SEND: `/app/chat.send`
- SUBSCRIBE: `/topic/chat/{conversationId}`
- 관리자 전체 상담 이벤트: `/topic/admin/inquiries`
- STOMP CONNECT 시 JWT Bearer Token 검증
- 메시지는 실시간 전송 전에 MySQL에 저장
- 관리자가 답변하면 사용자 Notification DB도 생성

## 2. 사용자 알림: SSE
- `GET /api/notifications/stream`
- Authorization Bearer Token을 포함한 fetch streaming 사용
- 알림 DB commit 이후 SSE로 전송
- 연결 종료 시 2초 후 자동 재연결
- Access Token 만료 시 Refresh Token으로 재발급 후 재연결
- 헤더 Dropdown은 기존 규칙대로 미읽음 최신 5개만 표시

## 3. 설문 응답: MySQL
- `survey_submissions` 테이블 추가
- `(survey_id, user_id)` UNIQUE로 중복 응답 차단
- `POST /api/surveys/{id}/responses`
- `GET /api/surveys/responses/mine`
- `GET /api/admin/surveys/{id}/results-data`
- 관리자 설문 결과 화면은 실제 DB 응답을 집계
- 응답 이력이 존재하는 설문은 삭제 차단

## 4. 선착순 이벤트: Redis 분산락
- Lock Key: `lock:event:{eventId}:apply`
- `SET NX EX` 성격의 `setIfAbsent` 사용
- 값은 UUID Token
- 해제는 Lua compare-and-delete로 본인 Lock만 삭제
- Lock 내부에서 Spring Transaction 수행
- 기존 DB UNIQUE `(user_id,event_id)`와 이중 방어

흐름:

```text
동시 신청 요청
  ↓
Redis Lock 획득
  ↓
DB에서 실제 정원 재확인
  ↓
Participation 저장
  ↓
Transaction Commit
  ↓
Redis Lock 해제
```

## 5. 관리자 대시보드 보강
- 이번 주 상담 증가 수: `chat_conversations.created_at` 실제 집계
- 이번 주 납부 등록 수: `fee_payers.uploaded_at` 기준 실제 집계

## 새로 추가된 주요 API

```text
POST /api/chat/conversations
GET  /api/chat/conversations
GET  /api/chat/conversations/{id}
POST /api/chat/conversations/{id}/messages

GET  /api/admin/chat/conversations
GET  /api/admin/chat/conversations/{id}
POST /api/admin/chat/conversations/{id}/messages
PATCH /api/admin/chat/conversations/{id}/close

GET  /api/notifications/stream

POST /api/surveys/{id}/responses
GET  /api/surveys/responses/mine
GET  /api/admin/surveys/{id}/results-data
```

## 실행 시 추가 사항
프론트에 `@stomp/stompjs`가 추가되었으므로 새 폴더에서는 반드시 `npm install`을 다시 실행한다.
