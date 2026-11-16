package com.damoim.payment;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.net.URI;
import java.net.http.*;
import java.time.Duration;
import java.util.*;

@Component
public class PaymentGateway {
    private final String secret;
    private final ObjectMapper mapper;
    private final HttpClient client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build();

    public PaymentGateway(@Value("${damoim.toss.secret-key:}") String secret, ObjectMapper mapper) {
        this.secret = secret;
        this.mapper = mapper;
    }

    public boolean enabled() {
        return secret.startsWith("test_gsk_");
    }

    public JsonNode confirm(String orderId, String paymentKey, int amount) {
        return call("POST", "/confirm", Map.of("orderId", orderId, "paymentKey", paymentKey, "amount", amount), "approve-" + orderId);
    }

    public JsonNode lookup(String orderId) {
        return call("GET", "/orders/" + orderId, null, null);
    }

    public JsonNode cancel(String orderId, String paymentKey, int amount) {
        return call("POST", "/" + paymentKey + "/cancel", Map.of("cancelReason", "학생 이벤트 신청 취소", "cancelAmount", amount), "cancel-" + orderId);
    }

    private JsonNode call(String method, String path, Object body, String key) {
        if (!enabled()) throw new IllegalStateException("토스 테스트 키 설정이 필요합니다.");
        try {
            var builder = HttpRequest.newBuilder(URI.create("https://api.tosspayments.com/v1/payments" + path)).timeout(Duration.ofSeconds(12))
                    .header("Authorization", "Basic " + Base64.getEncoder().encodeToString((secret + ":").getBytes(java.nio.charset.StandardCharsets.UTF_8)))
                    .header("Content-Type", "application/json");
            if (key != null) builder.header("Idempotency-Key", key);
            var request = builder.method(method, body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(mapper.writeValueAsString(body))).build();
            var response = client.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() / 100 != 2)
                throw new IllegalStateException("결제사 응답을 확인해야 합니다. HTTP " + response.statusCode());
            return mapper.readTree(response.body());
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("결제 응답 확인 대기", e);
        } catch (Exception e) {
            throw new IllegalStateException("결제사 응답 확인 대기", e);
        }
    }
}
