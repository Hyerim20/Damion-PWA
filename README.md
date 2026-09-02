# DAMOIM PWA — Full Page UI Prototype

다모임 학생회 이벤트·회비 정산 자동화 플랫폼의 React PWA + Spring Boot 프로젝트입니다.

## 이번 버전 포함 범위

### 사용자 WEB / PWA
- 홈: Hero/설문 배너, 빠른 메뉴, 오늘 날짜 기본 선택 캘린더, 공지, 이벤트 슬라이더, 알림 이동
- 이벤트 목록 / 상세 / 신청 정보 확인
- 결제 / 결제 성공 / 실패
- 취소·환불 3단계
- 전체 캘린더
- 공지 목록 / 상세
- 투명한 사용 내역
- 설문 목록 / 참여 / 완료
- AI 챗봇 / 학생회 문의
- 로그인 / 회원가입 / 이메일 인증 / 비밀번호 찾기
- 마이페이지 / 신청 / 취소 / 관심 / 챗봇 내역 / 프로필 수정 / 알림 설정 / 전체 알림 / 설정

### 관리자 WEB / Mobile PWA
- 대시보드
- 이벤트 목록 / 상세 / 등록 / 수정
- 일정 캘린더
- 회원·회비 CSV 관리
- 공지 목록 / 등록 / 수정
- 설문 목록 / 생성 / 수정 / 결과
- 상담·문의
- 취소·환불
- 학생회비 사용 내역 관리
- 관리자 설정
- 모바일 중앙 `+` 빠른 등록 Bottom Sheet: 이벤트 / 공지 / 설문

### Backend
- Event / Notice / Calendar 기존 API
- Notice 상세 API
- Survey 조회 API/Entity/Repository/Service
- Spending 조회 API/Entity/Repository/Service
- MySQL / Redis Docker 구성
- Demo data initializer

> 인증, 토스페이먼츠 실제 승인/취소, Rule Engine, 관리자 CRUD 저장, LLM 실제 API 호출은 후속 단계에서 연결합니다. 현재 UI는 연결 구조를 유지한 완성형 페이지 프로토타입이며, Home의 Event/Notice/Calendar는 기존 Spring Boot API를 우선 사용하고 실패 시 Demo data로 동작합니다.

## 실행

### 1. Docker
```bash
docker compose up -d
```

- MySQL: `127.0.0.1:3307`
- Redis: `127.0.0.1:6379`

### 2. Backend
IntelliJ에서 `backend/build.gradle`을 Gradle 프로젝트로 Load하고 Java 21을 선택합니다.
`com.damoim.DamoimApplication` 실행.

Backend: `http://localhost:8080`

API 예시:
- `GET http://localhost:8080/api/events`
- `GET http://localhost:8080/api/events/1`
- `GET http://localhost:8080/api/notices`
- `GET http://localhost:8080/api/notices/1`
- `GET http://localhost:8080/api/calendar?year=2026&month=9`
- `GET http://localhost:8080/api/surveys`
- `GET http://localhost:8080/api/spending`

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```

Frontend: `http://localhost:5173`

## Git 브랜치 권장
- `init`: 최초 정상 환경 고정
- `main`: 안정 버전
- `feature/user-pages`: 이번 전체 사용자 페이지
- `feature/admin-pages`: 관리자 고도화
- `feature/auth`, `feature/payment`, `feature/rule-engine` 등

## Interactive Prototype 0.2 추가사항

`CHANGELOG_INTERACTIVE.md`를 확인하세요. 이번 버전부터 관심목록, 신청/취소, 알림, 챗봇 상담, 학생회 연결/답변이 페이지 간 실제로 동기화됩니다. 현재 UI 검증 단계의 상태 저장소는 localStorage이며 이후 Spring Boot/MySQL로 이전할 수 있도록 프론트 상태 API를 한 곳(`src/state/AppStateContext.jsx`)에 모았습니다.
