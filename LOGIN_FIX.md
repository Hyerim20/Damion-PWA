# 로그인 수정 안내

이 버전은 로컬 로그인 실패의 흔한 두 원인을 함께 수정합니다.

1. Vite가 5174 등 다른 포트로 올라가 CORS가 막히는 문제
   - Vite를 5173 strictPort로 고정
   - Spring CORS는 localhost/127.0.0.1의 개발 포트를 허용
2. 이전 Docker volume의 기존 demo 계정 비밀번호가 새 BCrypt 값과 맞지 않는 문제
   - Spring Boot 시작 시 demo 계정 두 개의 비밀번호를 개발용 값으로 다시 맞춤

사용자: damoim@seoultech.ac.kr / damoim1234
관리자: admin@seoultech.ac.kr / admin1234

진단:
- http://localhost:8080/api/health
- curl -X POST http://localhost:8080/api/auth/login -H 'Content-Type: application/json' -d '{"email":"damoim@seoultech.ac.kr","password":"damoim1234"}'
