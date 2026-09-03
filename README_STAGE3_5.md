# 실행 체크

```bash
docker compose up -d
```

IntelliJ에서 `DamoimApplication.java` 실행 후:

```text
http://localhost:8080/api/health
```

프론트:

```bash
cd frontend
npm install
npm run dev
```

테스트 계정:

```text
사용자: damoim@seoultech.ac.kr / damoim1234
관리자: admin@seoultech.ac.kr / admin1234
```

실시간 상담 테스트는 사용자 브라우저와 관리자 브라우저를 따로 열어서 확인한다.

1. 사용자 로그인 → AI 챗봇 → 학생회 연결
2. 관리자 로그인 → 상담/문의
3. 사용자가 메시지 전송
4. 관리자 화면에 새로고침 없이 메시지가 나타나는지 확인
5. 관리자 답변
6. 사용자 채팅 화면에 즉시 답변이 나타나는지 확인
7. 사용자 상단 알림에도 SSE 알림이 즉시 추가되는지 확인
