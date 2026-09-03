# 다음 개발 단계

## Stage 6–7: 결제 신뢰성 묶음
1. TossPayments 테스트 결제
2. Payment State Machine (`READY → PROCESSING → DONE/FAILED/UNKNOWN`)
3. Redis 결제/취소 멱등키
4. Refund Rule Engine 실제 서버 계산
5. 재시도 + 결제 상태 Reconciliation

이 단계부터 TossPayments Test Client Key / Secret Key가 필요하다.

## Stage 8: Outbox + 비동기 후속 처리
1. `outbox_events` 테이블
2. 결제 완료/환불 완료와 Outbox 저장을 동일 DB Transaction으로 처리
3. Scheduler/Worker가 Outbox 처리
4. 실패 횟수 / next_retry_at / DEAD 상태

Kafka는 우선 넣지 않고 DB Outbox + Scheduler로 먼저 완성한다.

## Stage 9: Traffic Protection
1. API별 Redis Rate Limiting
2. 핵심/비핵심 API 우선순위
3. NORMAL/BUSY/CRITICAL/RECOVERY Rule Engine
4. Circuit Breaker / Retry

## Stage 10: 부하테스트 + 관측성
1. Locust 또는 k6
2. 동시 신청 100/500/1000명 테스트
3. Overbooking=0 검증
4. Actuator/Micrometer
5. Prometheus/Grafana

## Stage 11: 배포/인프라
1. Backend/Frontend Docker image
2. GitHub Actions CI
3. 무중단 배포
4. 여유가 있으면 Kubernetes HPA + liveness/readiness probe
