package com.damoim.chatbot.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.net.URI;
import java.net.http.*;
import java.time.Duration;
import java.util.List;
import java.util.Map;

@Component
public class GeminiClient {
    private static final String SYSTEM_PROMPT = """
        당신은 서울과학기술대학교 컴퓨터공학과 학생회 서비스 '다모임'의 안내 챗봇입니다.
        한국어로 두세 문장 이내에서 친절하고 간결하게 답하세요.
        다모임에는 공지, 이벤트 신청, 결제·환불, 대기자, 설문, 캘린더, 학생회 상담 기능이 있습니다.
        학생회실 위치: 미래관 305-4호 (서울특별시 노원구 공릉로 232).
        여기에 적히지 않은 장소, 연락처, 운영 시간, 행사 날짜, 결제 상태, 환불 금액은 추측하지 말고 해당 화면이나 학생회 상담을 안내하세요.
        비밀번호, 인증번호, 결제키 등 민감정보를 요구하지 마세요.
        """;

    private final String apiKey;
    private final String model;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    public GeminiClient(@Value("${damoim.gemini.api-key:}") String apiKey,
                        @Value("${damoim.gemini.model:gemini-3.5-flash-lite}") String model,
                        ObjectMapper objectMapper) {
        this.apiKey = apiKey;
        this.model = model;
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build();
    }

    public String generate(String question) {
        if (apiKey.isBlank()) throw new IllegalStateException("Gemini API 키가 설정되지 않았습니다.");
        try {
            Map<String, Object> body = Map.of(
                "systemInstruction", Map.of("parts", List.of(Map.of("text", SYSTEM_PROMPT))),
                "contents", List.of(Map.of("role", "user", "parts", List.of(Map.of("text", question)))),
                "generationConfig", Map.of("temperature", 0.2, "maxOutputTokens", 220)
            );
            HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create("https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent"))
                .timeout(Duration.ofSeconds(12))
                .header("Content-Type", "application/json")
                .header("x-goog-api-key", apiKey)
                .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(body)))
                .build();
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) throw new IllegalStateException("Gemini 응답 오류: " + response.statusCode());
            JsonNode parts = objectMapper.readTree(response.body()).path("candidates").path(0).path("content").path("parts");
            StringBuilder answer = new StringBuilder();
            parts.forEach(part -> { if (part.hasNonNull("text")) answer.append(part.get("text").asText()); });
            if (answer.isEmpty()) throw new IllegalStateException("Gemini가 답변을 생성하지 못했습니다.");
            return answer.toString().trim();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Gemini 요청이 중단되었습니다.", e);
        } catch (Exception e) {
            throw new IllegalStateException("Gemini 답변을 불러오지 못했습니다.", e);
        }
    }
}
