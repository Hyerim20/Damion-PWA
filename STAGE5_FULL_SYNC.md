# DAMOIM Stage 5 — 관리자 ↔ 사용자 전체 핵심 데이터 동기화

## 이번 단계 목표
관리자와 사용자가 같은 MySQL 데이터를 기준으로 동작하고, 변경 후 새로고침하지 않아도 필요한 화면이 다시 조회되도록 연결한다.

## 1. 상담 발신자 판별 수정
- 서버 `ChatMessageResponse`에 `senderUserId`를 항상 포함한다.
- 상담의 소유 학생 `conversation.userId`와 `message.senderUserId`를 비교한다.
- 두 값이 같으면 모든 학생 계정에서 `user` 메시지로 판별한다.
- 관리자 화면도 같은 규칙을 사용한다.
- 과거 데이터에서 sender type 값이 잘못되어도 sender user id가 학생 id와 같으면 학생 메시지로 복구한다.

## 2. 공개 데이터 실시간 동기화
`GET /api/sync/public-stream` SSE를 추가했다.

관리자 CRUD가 DB commit 된 뒤 다음 도메인 변경 이벤트를 발행한다.
- EVENT
- NOTICE
- SURVEY
- CALENDAR
- SPENDING

사용자 React는 SSE를 받고 실제 REST API를 다시 조회한다. 따라서 관리자 브라우저와 사용자 브라우저가 달라도 같은 DB 값을 보게 된다.

## 3. 관리자 데이터 실시간 동기화
`GET /api/admin/sync/stream` SSE를 추가했다.

사용자가 다음 작업을 하면 관리자 화면이 DB에서 다시 조회된다.
- 이벤트 신청 / 취소
- 설문 응답
- 학생회 상담 생성 / 메시지 / 종료
- 회비 명단 및 회원 상태 변경

관리자 Dashboard, 신청자 목록, 취소/환불 목록, 상담 목록이 실제 서버 상태를 기준으로 갱신된다.

## 4. 관리자와 사용자 데이터 연결 범위
| 기능 | 저장 기준 | 관리자 → 사용자 | 사용자 → 관리자 |
|---|---|---|---|
| 이벤트 | MySQL | SSE + REST 재조회 | 신청/취소 시 SSE 집계 |
| 공지사항 | MySQL | SSE + REST 재조회 | - |
| 설문 | MySQL | SSE + REST 재조회 | 응답 저장 후 관리자 갱신 |
| 일정 | MySQL | SSE + 월별 REST 재조회 | - |
| 학생회비 사용 내역 | MySQL | SSE + REST 재조회 | - |
| 회비/인증 상태 | MySQL | 사용자별 알림 SSE 후 `/users/me` 재조회 | - |
| 이벤트 신청/취소 | MySQL | - | 관리자 신청자/대시보드 갱신 |
| 상담 채팅 | MySQL + WebSocket | 실시간 | 실시간 |
| 사용자 알림 | MySQL + SSE | 실시간 | 읽음 상태 DB 저장 |

## 5. 관리자 이벤트 전체 목록 분리
- 사용자 `/api/events`: OPEN / ALWAYS 이벤트만 반환
- 관리자 `/api/admin/events`: CLOSED 포함 전체 이벤트 반환

관리자 화면이 사용자 공개 목록을 재사용해서 마감 이벤트가 사라지는 문제를 제거했다.

## 6. 관리자 신청자/취소 목록
기존에는 로그인한 관리자 자신의 신청 상태를 잘못 참조할 수 있었다.

추가 API:
- `GET /api/admin/participations`
- `GET /api/admin/participations?eventId={id}`
- `GET /api/admin/participations/cancellations`

모든 학생의 실제 Participation 데이터를 조회한다.

## 7. 공지 전체 목록
사용자 전체 공지 페이지는 최신 5건 제한이 아니라 DB의 전체 공지를 반환한다.
홈 화면에서만 프론트가 최신 4건을 표시한다.

## 8. 복구 전략
SSE는 즉시 갱신용이고 단일 진실 공급원은 MySQL이다.
브라우저 탭이 잠들거나 SSE를 놓친 경우 `focus` / `visibilitychange`에서 다시 REST 조회하여 복구한다.

## 테스트 시나리오
1. 일반 학생 A 로그인
2. 관리자 별도 브라우저 로그인
3. 관리자가 이벤트 생성 → 학생 이벤트 목록/홈에 표시
4. 관리자가 공지 생성 → 학생 공지 목록/홈에 표시
5. 관리자가 설문 생성 → 학생 설문/캘린더에 표시
6. 관리자가 일정 생성 → 학생 캘린더에 표시
7. 관리자가 사용 내역 생성 → 학생 투명한 사용 내역에 표시
8. 학생이 이벤트 신청 → 관리자 Dashboard/신청자 목록 갱신
9. 학생이 신청 취소 → 관리자 취소/환불 목록 갱신
10. 학생이 설문 응답 → 관리자 설문 결과 갱신
11. 학생이 상담 메시지 전송 → 관리자에서 해당 학생 이름으로 표시
12. 다른 학생 B로 로그인 → 상담/신청/알림이 B의 userId 기준으로 별도 관리되는지 확인
