# DAMOIM 서버 연동 2단계 — 관리자 CRUD + 반응형 메뉴

## 이번 단계 핵심

### 1. 관리자 반응형 사이드 메뉴
- 900px 이하에서 왼쪽 고정 Sidebar 대신 상단 햄버거 버튼 표시
- 햄버거 클릭 시 왼쪽 Drawer 열림
- 배경 클릭 / X / ESC / 메뉴 이동 시 자동 닫힘
- 모바일 하단 `더보기`도 같은 Drawer를 열도록 통합
- Drawer 안에서 대시보드, 이벤트, 캘린더, 회원/회비, 공지, 설문, 문의, 환불, 사용내역, 운영로그, 설정 이동 가능

### 2. 관리자 저장/수정/삭제 실제 서버 연동
다음 기능은 React local state가 아니라 Spring Boot API → MySQL 저장을 기준으로 동작한다.
- 이벤트 등록 / 수정 / 삭제
- 공지 등록 / 수정 / 삭제
- 설문 등록 / 수정 / 삭제
- 일정 직접 등록 / 수정 / 삭제
- 학생회비 사용 내역 등록 / 수정 / 삭제
- 기존 회비 CSV 업로드 / 회원 상태 수정은 1단계 서버 연동 유지

### 3. 사용자 화면과 서버 데이터 공유
- 앱 시작 시 events, notices, surveys, spending, 현재 월 calendar를 Spring Boot에서 조회
- 관리자가 이벤트/공지/설문/사용내역을 저장하면 같은 프론트 상태에도 즉시 반영
- 다른 브라우저의 사용자는 새로 접속/새로고침하면 MySQL의 동일 데이터를 조회

### 4. 캘린더 강화
- 사용자 캘린더와 관리자 캘린더 모두 이전/다음 달 이동 시 해당 월 데이터를 API에서 조회
- 이벤트 등록/수정 시 신청 시작, 신청 마감, 행사 시작, 행사 종료 일정 자동 생성
- 설문 등록/수정 시 설문 시작/마감 일정 자동 생성
- 자동 생성 일정은 캘린더에서 직접 수정/삭제할 수 없고 원본 이벤트/설문에서 수정하도록 보호

### 5. 새 콘텐츠 알림
- 관리자 새 이벤트 등록 → 학생 사용자에게 EVENT 알림 DB 저장
- 관리자 새 공지 등록 → 학생 사용자에게 NOTICE 알림 DB 저장
- 관리자 새 설문 등록 → 학생 사용자에게 SURVEY 알림 DB 저장
- 사용자 종 아이콘의 기존 `미읽음 최신 5개` 규칙과 함께 사용 가능

### 6. 이벤트 삭제 안전성
- 신청 이력이 있는 이벤트는 삭제를 막고 `마감` 상태로 변경하도록 안내
- 신청 이력이 없는 이벤트는 관심목록 레코드를 정리한 뒤 삭제

## 이번 단계 API

```text
POST   /api/admin/events
PUT    /api/admin/events/{id}
DELETE /api/admin/events/{id}

POST   /api/admin/notices
PUT    /api/admin/notices/{id}
DELETE /api/admin/notices/{id}

POST   /api/admin/surveys
PUT    /api/admin/surveys/{id}
DELETE /api/admin/surveys/{id}

POST   /api/admin/calendar
PUT    /api/admin/calendar/{id}
DELETE /api/admin/calendar/{id}

POST   /api/admin/spending
PUT    /api/admin/spending/{id}
DELETE /api/admin/spending/{id}
```

## 아직 다음 단계로 남긴 것
- 학생회 상담/문의 MySQL 저장
- 관리자 상담 답변 MySQL 저장
- SSE 또는 WebSocket 실시간 답변/알림
- 설문 응답 테이블 및 실제 집계
- 관리자 알림 DB 저장
- TossPayments
- Refund Rule Engine
- Redis 결제 멱등성 / 이벤트 신청 Lock
- AI API

### 7. Docker 버전 교체 충돌 완화
- Compose project 이름을 `damoim`으로 고정
- 고정 `container_name` 제거
- MySQL/Redis volume 이름을 고정해 새 ZIP 폴더로 교체해도 동일 개발 DB를 계속 사용하기 쉬움
- 이전의 `damoim-mysql`, `damoim-redis` 고정 이름 컨테이너는 최초 1회만 제거 필요
