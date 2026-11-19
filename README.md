# 다모임 (DAMOIM)

서울과학기술대학교 컴퓨터공학과 학생회를 위한 **행사 신청·결제·운영 플랫폼**입니다.
학생은 행사를 신청하고 결제·환불·대기까지 한 곳에서 처리하고, 학생회는 신청률을 보고 홍보가 필요한 행사를 추천받습니다.
PWA라서 휴대폰 홈 화면에 앱처럼 설치해 쓸 수 있습니다.

- **서비스 주소**: https://168-107-60-122.sslip.io (Oracle Cloud 무료 서버에서 상시 운영)
- 학생 화면은 누구나 접속할 수 있고, 관리자 화면(`/admin`)은 평소에는 막혀 있으며 심사 기간에만 엽니다.

![시스템 구성도](docs/presentation/damoim-architecture.png)

## 기존 학과 사이트와 다른 점

| 구분 | 기존 학과 사이트 | 다모임 |
| --- | --- | --- |
| 행사 신청 | 신청서 제출 | 신청 기간·정원·상태를 서버가 자동 관리 |
| 결제 | 계좌이체 등 외부 처리 | 토스페이먼츠 결제·환불 연동, 중복 결제 방지 |
| 정원 초과 | 수동 관리 | 대기 순번 발급, 취소 시 다음 대기자 자동 승급 |
| 참여율 관리 | 관리자가 직접 확인 | 신청률·마감일을 분석해 홍보가 필요한 행사 추천 |
| 홍보 효과 | 측정 어려움 | 알림 전후 신청률 변화 기록 |
| 학생 인증 | 일반 로그인 | 학교 이메일 인증 + 학생회비 납부자 명단(CSV) 대조 |
| 문의 | 별도 연락 | AI 챗봇 + 학생회 실시간 상담 |
| 장애 대응 | 일반 웹사이트 수준 | 트래픽이 몰리면 대기열로 입장 조절 |

## 주요 기능

**학생(사용자)**
- 이메일·카카오 로그인, 학교 이메일 인증, 학생회비 납부 인증
- 행사 목록·상세, 신청, 토스 결제, 취소·환불(예상 환불액 미리 보기), 대기 순번
- 공지사항, 캘린더, 설문·투표, 학생회비 사용 내역, 찜, 알림
- AI 챗봇 상담(규칙 + Gemini), 학생회 실시간 상담(채팅)

**학생회(관리자)**
- 대시보드, 행사·공지·설문 관리, 캘린더, 회원·납부자 명단 관리
- 환불 처리, 학생회비 사용 내역 관리, 상담 응대
- 운영 추천: 신청률이 낮은 행사 홍보 추천, 반복 홍보, 홍보 전후 신청률 기록
- 서비스 운영 현황: 초당 요청 수, 응답 시간, 오류율, 대기 인원, 결제 확인 대기 건수

## 기술 스택

| 영역 | 사용 기술 |
| --- | --- |
| 프론트엔드 | React 18, React Router, Vite, PWA(vite-plugin-pwa), STOMP(WebSocket) |
| 백엔드 | Java 21, Spring Boot 3.4 (Web, Security, JPA, Validation, WebSocket, Mail, OAuth2) |
| 데이터 | MySQL 8.4, Redis 7.4 |
| 외부 서비스 | 토스페이먼츠(테스트 결제), 카카오 로그인, Google Gemini API, SMTP 메일 |
| 실행·배포 | Oracle Cloud(Always Free, Ubuntu 24.04), Docker Compose, Nginx, Caddy(자동 HTTPS, Let's Encrypt) |
| 선택 기능 | Kafka (알림 비동기 처리) |

## 아키텍처

```mermaid
flowchart LR
  U[브라우저 / PWA] --> N[Nginx]
  N -->|/api, /ws| A[Spring Boot API]
  A --> M[(MySQL)]
  A --> R[(Redis)]
  A --> T[토스페이먼츠]
  A --> K[카카오 OAuth]
  A --> G[Gemini API]
  A --> O[(Outbox 테이블)]
  O -. 선택 .-> Q[Kafka]
```

- **Nginx**: 화면 파일(React 빌드 결과)을 보내 주고, `/api`와 `/ws` 요청은 백엔드로 넘깁니다.
- **Spring Boot API**: 모든 규칙(정원, 결제 금액, 환불액, 권한)을 서버에서 판단합니다. 브라우저가 보낸 값은 믿지 않습니다.
- **MySQL**: 회원, 행사, 신청, 결제 주문, 상담, 설문 등 모든 기록을 저장합니다.
- **Redis**: 로그인 세션, 요청 속도 제한, 신청 대기열에 씁니다.
- **실시간 통신**: 학생회 상담은 WebSocket(STOMP), 알림과 관리자 화면 갱신은 SSE를 씁니다.

### 배포 구성 (Oracle Cloud)

```mermaid
flowchart LR
  S[학생 휴대폰] -->|HTTPS| G[Caddy · 자동 HTTPS]
  P[관리자 PC] -->|HTTPS| G
  subgraph VM[Oracle Cloud 무료 서버 · Docker Compose]
    G --> N[Nginx]
    N -->|화면 파일| F[React PWA 빌드]
    N -->|/api, /ws| A[Spring Boot]
    A --> M[(MySQL 8.4)]
    A --> R[(Redis 7.4)]
  end
  A --> X[토스 · 카카오 · Gemini · SMTP]
```

- 서버는 메모리 1GB짜리 무료 VM이라 **서버에서 빌드하지 않고**, 미리 빌드한 jar와 화면 파일만 올려 실행합니다. 스왑 4GB와 메모리 절약 설정(JVM `-Xmx384m`, MySQL 버퍼 축소)을 씁니다.
- **관리자 경로 보호는 두 겹**입니다. Nginx가 공개 주소의 `/admin`을 평소에는 403으로 막고(심사 기간에만 개방), 관리자 API는 Spring Security가 ADMIN 권한으로 검사합니다.
- 관리자 화면을 상시 공개하지 않는 이유: 회원 개인정보 조회·환불 권한이 있어 탈취 시 피해가 크고, 공개 주소의 `/admin`은 자동 비밀번호 대입 공격 대상이 되기 때문입니다.

### 폴더 구조

```text
Damoim-PWA/
├── frontend/                 React 앱
│   └── src/
│       ├── api/              서버 API 호출 (http.js가 토큰·재시도 처리)
│       ├── state/            AppStateContext.jsx: 화면 전체가 함께 쓰는 상태와 동작
│       ├── pages/user/       학생 화면
│       ├── pages/admin/      관리자 화면
│       ├── components/       화면 조각 (헤더, 카드, 팝업 등)
│       └── utils/            순수 계산 함수 (챗봇 규칙, 행사 상태 등) + *.test.js
├── backend/                  Spring Boot 앱 (기능별 패키지)
│   └── src/main/java/com/damoim/
│       ├── auth/             로그인, JWT, 카카오, 이메일 인증
│       ├── event/            행사
│       ├── participation/    신청, 취소, 대기열 승급
│       ├── payment/          토스 결제, 환불 규정(RefundPolicy)
│       ├── chat/             학생회 실시간 상담
│       ├── chatbot/          AI 챗봇 (Gemini)
│       ├── automation/       운영 추천, 홍보 캠페인
│       ├── traffic/          트래픽 감시, 입장 대기열
│       ├── outbox/           알림 작업 기록 (Kafka 선택)
│       ├── survey/ notice/ calendar/ spending/ feepayer/ favorite/ notification/ user/
│       └── global/           공통 설정 (보안, 응답 형식, 예외 처리)
├── deploy/                   공개용 Nginx 설정과 Dockerfile
│   └── oracle/               Oracle 서버 배포 설정 (compose, 메모리 절약, 관리자 열기·닫기)
├── scripts/                  실행·시연·점검 스크립트
├── docker-compose.yml        개발용 MySQL·Redis
├── compose.preview.yml       로컬 전체 실행 (웹·백엔드·DB)
├── compose.public.yml        임시 공개 주소용 실행 (사용자 8091, 관리자 8092)
└── compose.kafka.yml         Kafka 추가 실행
```

각 백엔드 기능 폴더는 `controller`(요청 받기) → `service`(규칙 처리) → `repository`(DB 읽기·쓰기) → `entity`(DB 테이블) 순서로 나뉘고, 주고받는 데이터 모양은 `dto`에 있습니다.

## 핵심 설계

### 1. 정원과 대기열
- 신청할 때 행사 행을 잠그고(비관적 잠금) 정원을 확인합니다. 동시에 몰려도 정원을 넘지 않습니다.
- 정원이 차면 실패로 버리지 않고 신청 시각 순서로 대기 번호를 줍니다.
- 신청자 한 명이 취소하면 첫 대기자 한 명만 승급합니다. 유료 행사는 10분 안에 결제해야 하고, 결제하지 않으면 자동 취소되어 다음 사람에게 넘어갑니다.

### 2. 결제 무결성
- 결제 금액은 서버가 행사 가격과 회비 납부 여부로 계산합니다.
- 결제 성공 화면 주소는 증거로 쓰지 않습니다. 서버가 토스 승인 API를 직접 호출해 주문 번호·금액·결제 키가 모두 맞을 때만 결제 완료로 저장합니다.
- 같은 결제를 두 번 승인하지 않도록 주문 키와 결제 키에 유일 제약을 둡니다.
- 승인 응답을 못 받으면 `UNKNOWN`으로 두고, 스케줄러가 토스 조회 API로 다시 확인합니다.

### 3. 환불 규정
`payment/RefundPolicy.java` 한 곳에서 계산합니다. 행사 시작 **7일 전까지 100%, 1일 전까지 70%, 그 이후 0%**입니다. 챗봇의 예상 환불액도 같은 규칙을 씁니다.

### 4. 트래픽 보호
- 10초 단위로 요청 수, 응답 시간, 오류율을 보고 `NORMAL → BUSY → CRITICAL → RECOVERY` 모드를 자동으로 바꿉니다.
- 바쁠 때는 초당 입장 인원을 줄이고 대기 화면을 보여 줍니다. Redis가 끊기면 정원 초과를 막기 위해 신청을 잠시 막습니다.

### 5. 알림과 Kafka
결제 확정은 MySQL 트랜잭션으로 끝냅니다. 알림 작업은 같은 트랜잭션에서 Outbox 테이블에 기록하고, 기본은 백엔드가 직접 처리합니다. Kafka를 켜면 Outbox를 Kafka로 보내 처리합니다. Kafka가 고장 나도 결제가 되돌려지지 않습니다.

### 6. AI 챗봇 역할 분담
| 담당 | 질문 | 이유 |
| --- | --- | --- |
| 규칙 (`frontend/src/utils/chatbotEngine.js`) | 내 결제 상태, 내 대기 순번, 내 신청 내역, 내가 신청한 행사의 환불 규정·예상 환불액 | 개인 정보는 외부 AI에 보내지 않고, 내 데이터로 정확히 계산 |
| Gemini (`backend/.../chatbot/`) | 행사 일정·장소·참가비·마감·정원, 월별 행사, 환불 규정, 학생회실 위치, 그 밖의 자유 질문 | 서버가 DB의 모든 행사와 미리 계산한 월별 정리·행사 상태를 함께 보내고, 데이터에 없는 내용은 지어내지 않게 지시 |

## 실행 방법

필요한 것: Docker Desktop, Node.js 22. (백엔드는 Docker 안에서 빌드하므로 Java를 따로 설치하지 않아도 됩니다.)

### 1. 환경 변수
`.env.example`을 복사해 `.env.public`을 만들고 값을 채웁니다. **이 파일은 커밋하지 않습니다.**

| 이름 | 용도 |
| --- | --- |
| `PREVIEW_DB_PASSWORD`, `PREVIEW_DB_ROOT_PASSWORD`, `PREVIEW_JWT_SECRET` | DB 비밀번호, 로그인 토큰 서명 키 (`openssl rand -hex 32`로 생성) |
| `PUBLIC_ADMIN_EMAIL`, `PUBLIC_ADMIN_PASSWORD` | 서버가 시작할 때 만드는 관리자 계정 |
| `TOSS_CLIENT_KEY`, `TOSS_SECRET_KEY` | 토스페이먼츠 테스트 키 |
| `KAKAO_CLIENT_ID`, `KAKAO_CLIENT_SECRET` | 카카오 로그인 |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | AI 챗봇 (Google AI Studio 키) |
| `MAIL_*` | 학교 이메일 인증 메일 발송 |
| `NGROK_AUTHTOKEN`, `NGROK_DOMAIN` | 고정 공개 주소 (선택) |

### 2. 빌드와 실행
```bash
# 이미지 만들기 (코드를 바꿀 때마다 다시 실행)
docker build -t damoim-preview-web ./frontend
docker build -t damoim-preview-backend ./backend
docker build -t damoim-public-web -f deploy/PublicWeb.Dockerfile deploy

# 실행
docker compose -p damoim-public --env-file .env.public -f compose.public.yml up -d mysql redis backend web admin-web
```

| 화면 | 주소 |
| --- | --- |
| 사용자 | http://127.0.0.1:8091 |
| 관리자 | http://127.0.0.1:8092 |
| 서버 상태 | http://127.0.0.1:8092/api/health |

- 멈추기: `docker compose -p damoim-public -f compose.public.yml stop`
- **`down -v`는 DB 데이터를 지우므로 쓰지 않습니다.**
- 고정 공개 주소로 열기: `scripts/start-fixed-public.sh` (ngrok 값 필요)
- PWA라서 브라우저가 예전 화면을 저장해 둘 수 있습니다. 화면이 안 바뀌면 탭을 닫고 `Cmd+Shift+R`로 새로고침합니다.

### 3. Oracle Cloud 배포

1GB 무료 VM에서는 Gradle·npm 빌드가 메모리 부족으로 실패하므로, **빌드는 개발 PC에서 하고 결과물만 서버로 보냅니다.**

**① 개발 PC에서 빌드**
```bash
cd backend && docker run --rm -v "$PWD":/workspace -v damoim-gradle-cache:/home/gradle/.gradle -w /workspace gradle:8.14.3-jdk21 gradle --no-daemon bootJar
cd ../frontend && VITE_API_BASE_URL=/api npm run build
```

**② 서버에 올릴 폴더 구성** (`~/damoim`)
```text
damoim/
├── backend/damoim-backend.jar      ← backend/build/libs/damoim-backend.jar
├── frontend/dist/                  ← frontend/dist
├── nginx/default.conf              ← deploy/oracle/nginx/admin-closed.conf
├── nginx/admin-open.conf, admin-closed.conf
├── compose.yml                     ← deploy/oracle/compose.yml
├── compose.override.yml            ← deploy/oracle/compose.oracle.yml
├── caddy/Caddyfile                 ← deploy/oracle/caddy/Caddyfile (서버 주소에 맞게 수정)
├── admin-access.sh                 ← deploy/oracle/admin-access.sh
└── .env                            ← deploy/oracle/.env.example을 채워서 SCP로 전송 (Git에 올리지 않음)
```

**③ 서버에서 실행**
```bash
# 최초 1회: Docker 설치, 스왑 4GB 추가
curl -fsSL https://get.docker.com | sudo sh
sudo fallocate -l 4G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile

cd ~/damoim
chmod 600 .env && chmod -R a+rX frontend nginx
sudo docker compose --env-file .env up -d          # 서버가 뜨는 데 약 2분
curl http://127.0.0.1:8080/api/health              # 200이면 성공
```

**④ 관리자 화면 열기·닫기**
```bash
bash ~/damoim/admin-access.sh open    # 심사 기간: 공개 주소에서 /admin 허용
bash ~/damoim/admin-access.sh close   # 평소: 공개 주소의 /admin 차단
# 닫혀 있을 때 운영자는 SSH 터널로 접속: ssh -L 8093:127.0.0.1:8080 ubuntu@<서버 IP> → http://localhost:8093/admin
```

- 공개 주소는 `<서버 IP를 -로 이은 값>.sslip.io`입니다. 별도 도메인 없이 서버 IP로 Let's Encrypt 인증서를 받으며, Oracle 방화벽(Security List)과 VM의 iptables에서 80·443 포트를 열어야 합니다.
- 카카오 로그인은 카카오 개발자 콘솔에 `<공개 주소>/api/auth/kakao/callback`을 Redirect URI로 등록해야 합니다.
- `down -v`는 DB 데이터를 지우므로 쓰지 않습니다.

### 4. 테스트
```bash
cd frontend && npm test          # 프론트 단위 테스트
cd frontend && npm run build     # 프론트 빌드 확인
cd backend && docker run --rm -v "$PWD":/workspace -w /workspace gradle:8.14.3-jdk21 gradle test   # 백엔드 테스트
```

### 코드 정렬
프론트는 Prettier를 씁니다. 커밋 전에 `cd frontend && npm run format`을 실행합니다.

## 시연 순서 (발표용)
1. 학생 화면에서 행사 신청 → 토스 테스트 결제 → 신청·결제 내역 확인
2. 정원이 찬 행사에 두 계정이 대기 1·2번으로 신청 → 기존 신청 취소 → 한 명만 승급되는지 확인
3. 챗봇: "11월 행사 뭐 있어?", "환불 규정 알려줘" → 신청한 행사 중에서 고르기 → 예상 환불액 확인
4. 학생회 상담: 학생이 문의 → 관리자 화면에서 답변 → 학생 화면에 바로 표시
5. 관리자 운영 추천에서 신청률이 낮은 행사 홍보 → 학생 화면 홍보 팝업 → 홍보 전후 신청률 확인
6. `node scripts/demo-traffic.mjs`로 요청을 몰아 보내고 운영 현황이 `NORMAL → BUSY → RECOVERY → NORMAL`로 바뀌는 모습 확인
