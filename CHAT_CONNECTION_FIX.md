# 학생회 상담 연결 수정

## 확인된 원인

1. WebSocket(STOMP) 메시지 처리 스레드에서 `CurrentUser`가 HTTP `SecurityContext`를 조회하고 있었습니다. STOMP CONNECT 인증은 `Principal`에는 들어가지만 HTTP SecurityContext와는 별개이므로, 김다모 학생이 WebSocket으로 메시지를 보내면 `로그인이 필요합니다` 오류가 발생할 수 있었습니다.
2. 학생이 `학생회 연결`만 눌러 상담방을 생성했을 때 관리자 WebSocket으로 `새 상담 생성` 이벤트를 발행하지 않아, 관리자가 이미 상담 페이지를 열어 둔 경우 새 상담이 즉시 목록에 나타나지 않았습니다.
3. WebSocket 연결이 끊겨 REST fallback으로 메시지를 보낼 경우 상대방 topic으로 재발행하지 않아 실시간성이 끊겼습니다.

## 수정 내용

- `ChatService.sendAsUser(userId, request)` 추가
- WebSocket Controller는 STOMP Principal의 userId를 서비스에 명시적으로 전달
- 상담 생성 즉시 `/topic/admin/inquiries`에 생성 이벤트 발행
- 사용자/관리자 REST fallback 전송도 `/topic/chat/{id}`와 `/topic/admin/inquiries`에 발행
- WebSocket disconnect 상태를 프론트에서 표시
- 재연결 중에는 REST fallback이 안전하게 사용됨

## 테스트

1. 사용자 브라우저: `damoim@seoultech.ac.kr / damoim1234` 로그인
2. AI 챗봇에서 해결 불가 질문 → 학생회 연결
3. 관리자 브라우저/시크릿 창: `admin@seoultech.ac.kr / admin1234` 로그인 → 상담/문의
4. 새 상담이 관리자 목록에 새로고침 없이 나타나는지 확인
5. 사용자 메시지가 관리자에게 즉시 도착하는지 확인
6. 관리자 답변이 사용자에게 즉시 도착하고 SSE 알림도 발생하는지 확인
