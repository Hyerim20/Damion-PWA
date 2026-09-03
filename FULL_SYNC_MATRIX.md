# 관리자 ↔ 사용자 연동 체크리스트

- [x] 이벤트 CRUD → 사용자 이벤트 / 홈 / 캘린더
- [x] 공지 CRUD → 사용자 홈 / 전체 공지
- [x] 설문 CRUD → 사용자 설문 / 캘린더
- [x] 수동 일정 CRUD → 사용자 캘린더
- [x] 학생회비 사용 내역 CRUD → 사용자 투명한 사용 내역
- [x] CSV 회비 명단 → 사용자 납부/인증 배지
- [x] 회원 회비/인증 수동 변경 → 해당 사용자 배지
- [x] 사용자 이벤트 신청 → 관리자 Dashboard / 신청자
- [x] 사용자 신청 취소 → 관리자 Dashboard / 취소·환불
- [x] 사용자 설문 응답 → 관리자 설문 응답/집계
- [x] 학생회 상담 → 사용자/관리자 WebSocket
- [x] 상담 발신자 → senderUserId + conversation.userId 기준
- [x] 사용자 알림 → MySQL + SSE, 미읽음 최신 5개 Dropdown
- [x] 공개 데이터 SSE 재조회
- [x] 관리자 데이터 SSE 재조회
- [x] focus/visibility 복구 재조회

## 의도적으로 아직 다음 단계인 항목
- 실제 TossPayments
- Payment State Machine / 멱등성 / 보정
- Refund Rule Engine 최종 서버화
- 실제 LLM API
- 관리자 설정 영구 저장/멀티 관리자 세분화
- 운영 Audit Log의 DB 영구 저장
- Rate Limiting / Outbox / Retry / CI-CD / K8s
