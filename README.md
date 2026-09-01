# 다모임(DAMOIM) PWA Starter — Gradle Edition

학생회 이벤트 신청·결제·환불·회비 인증·공지·설문·AI 상담을 하나로 묶는 **React PWA + Spring Boot** 프로젝트입니다.

## 현재 포함된 범위

- 사용자 WEB 메인 화면: 확정된 UX/UI 시안을 기준으로 구현
- 모바일 반응형/PWA 레이아웃
- 로그인 전/후 헤더 구조
- 알림 Dropdown
- 메인 배너 + 설문 카드
- 바로가기 4종: 이벤트 신청 / 캘린더 / 투명한 사용 내역 / AI 챗봇 상담
- 주요 일정 캘린더
- 공지사항 카드
- 신청 중 이벤트 가로 슬라이더
- 모든 `전체보기/상세보기` 액션을 **카드 우측 상단**에 배치하는 공통 컴포넌트
- 사용자/관리자 주요 Route 골격
- Spring Boot + MySQL + Redis 기본 연결
- Event / Notice / CalendarItem 기본 도메인과 조회 API
- 초기 샘플 데이터 Seeder
- PWA manifest / install 설정

## 기술 스택

### Frontend
- React 18
- React Router
- Vite
- vite-plugin-pwa
- Lucide React

### Backend
- Java 21
- Spring Boot 3.4.5
- **Gradle 8.14.3 (Groovy DSL)**
- Spring Data JPA
- Spring Security
- Spring Data Redis
- MySQL

> Maven의 `pom.xml`은 제거했고, 백엔드 의존성은 `backend/build.gradle`에서 관리합니다.

---

# IntelliJ에서 시작

## 1. 새 압축파일을 별도 폴더에 풀기

이전 Maven 버전 위에 덮어쓰기보다 새 Gradle 버전을 별도 폴더에 풀어 여는 것을 권장합니다.

IntelliJ → **File → Open** → `damoim-pwa-starter` 선택.

## 2. JDK 확인

**File → Project Structure → Project SDK → JDK 21**

Gradle JVM도 JDK 21로 맞춥니다.

**Settings → Build, Execution, Deployment → Build Tools → Gradle → Gradle JVM → 21**

## 3. MySQL / Redis 실행

프로젝트 루트에서:

```bash
docker compose up -d
```

기본값:
- MySQL: `localhost:3306`
- DB: `damoim`
- 사용자: `damoim`
- 비밀번호: `damoim1234`
- Redis: `localhost:6379`

이미 이전 버전에서 Docker 컨테이너가 실행 중이면 다시 생성할 필요 없이 그대로 사용할 수 있습니다.

확인:

```bash
docker compose ps
```

## 4. Backend를 Gradle 프로젝트로 Sync

IntelliJ에서 `backend/build.gradle` 파일을 엽니다.

상단에 **Load Gradle Changes / Import Gradle Project** 알림이 보이면 클릭합니다.

오른쪽에 코끼리 모양 **Gradle** 창이 나타나면 정상입니다.

### Wrapper가 아직 없는 경우

이 압축본에는 Gradle 버전을 고정하는 `gradle-wrapper.properties`를 넣어두었습니다. 다만 wrapper 바이너리 자체가 IDE에서 아직 생성되지 않았다면 IntelliJ의 Gradle 설정에서 Gradle 8.14.3을 사용하거나, 한 번만 Wrapper를 생성하면 됩니다.

Gradle이 로컬에 있다면 `backend`에서:

```bash
gradle wrapper --gradle-version 8.14.3
```

macOS에서 Gradle이 없다면 Homebrew 사용 시:

```bash
brew install gradle
```

그 후 위 wrapper 명령을 한 번 실행합니다. Wrapper가 생성된 뒤부터는 로컬 Gradle 설치가 필요 없습니다.

## 5. Backend 실행

가장 쉬운 방법:

`backend/src/main/java/com/damoim/DamoimApplication.java`

열기 → `main()` 왼쪽 ▶ → **Run 'DamoimApplication'**

정상 실행 메시지 예:

```text
Tomcat started on port 8080
Started DamoimApplication
```

Backend:

```text
http://localhost:8080
```

Wrapper 생성 이후 Terminal에서도 실행할 수 있습니다.

```bash
cd backend
./gradlew bootRun
```

빌드:

```bash
./gradlew clean build
```

테스트:

```bash
./gradlew test
```

## 6. Frontend 실행

새 Terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend:

```text
http://localhost:5173
```

---

# Gradle 파일 역할

```text
backend/
├── build.gradle               # Spring Boot 및 라이브러리 의존성
├── settings.gradle            # 프로젝트 이름
├── gradle.properties          # Gradle JVM/캐시 공통 설정
├── gradle/
│   └── wrapper/
│       └── gradle-wrapper.properties
└── src/
```

앞으로 라이브러리를 추가할 때는 `pom.xml`이 아니라 **`backend/build.gradle`만 수정**합니다.

예:

```gradle
dependencies {
    implementation 'org.springframework.boot:spring-boot-starter-web'
    implementation 'org.springframework.boot:spring-boot-starter-data-jpa'
}
```

---

# URL 이름에 damoim 넣기

개발 중에는:

```text
http://localhost:5173
```

실제 배포 시에는 프로젝트/도메인 설정에 따라 다음처럼 `damoim`을 포함할 수 있습니다.

```text
https://damoim.example.com
https://damoim.vercel.app
```

도메인 사용 가능 여부는 배포 시점에 결정됩니다. 코드 내부 프로젝트명과 PWA 명칭은 `damoim` 기준으로 유지합니다.

---

# 디자인 수정 원칙

나중에 페이지마다 다시 수정하지 않도록 공통 설정을 중앙화했습니다.

- 색상 / Radius / Shadow / spacing: `frontend/src/styles/tokens.css`
- 공통 카드: `SectionCard.jsx`
- 공통 버튼: `ActionButton.jsx`
- 사용자 Header: `UserHeader.jsx`
- 카드 우측 상단 `전체보기/상세보기`: `SectionCard`의 `actionLabel`, `actionTo`
- API 주소: `frontend/.env`

**전체보기와 상세보기는 앞으로 모든 카드에서 우측 상단 배치를 기본 규칙으로 유지합니다.**
