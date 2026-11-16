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
            한국어로 친절하고 간결하게 답하세요. 목록이 필요하면 "• "로 시작하는 줄로 보여 주세요. 채팅 화면은 마크다운을 표시하지 못하므로 **, #, ` 같은 기호를 쓰지 마세요.
            행사가 끝났는지, 신청할 수 있는지는 직접 판단하지 말고 각 행사의 "행사 상태"와 "신청 상태"를 그대로 쓰세요. "신청 마감"은 행사가 끝났다는 뜻이 아닙니다.
            상태 값은 그대로 나열하지 말고 "아직 시작 전이고, 신청은 마감됐어요"처럼 자연스러운 문장으로 풀어 말하세요.
            사실은 오직 아래 [다모임 데이터]에서만 가져오세요. 데이터에 없는 행사, 날짜, 장소, 금액, 연락처, 운영 시간은 절대 지어내지 말고
            "다모임에 등록되어 있지 않다"고 말한 뒤 학생회 상담을 안내하세요.
            "11월 행사", "11월"처럼 달을 물으면 직접 계산하지 말고 [다모임 데이터]의 "월별 정리" 줄을 그대로 쓰세요.
            "열리는 행사"만 그 달의 행사라고 말하고, 신청 마감과 계속 진행 중 항목은 따로 구분해서 알려 주세요. 다른 달에 열린 행사를 그 달 행사라고 하지 마세요.
            행사를 특정하지 않은 질문인데 답이 행사마다 다르면, 해당되는 행사 이름을 보여 주고 어떤 행사인지 되물으세요.
            이전 대화는 질문의 뜻을 이해하는 데만 쓰고, 지금 질문과 관계없는 이전 행사 이야기를 다시 꺼내지 마세요.
            사용자의 개인 신청·결제 상태는 모르므로, 그런 질문에는 마이페이지 신청 내역·결제 내역을 안내하세요.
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

    public String generate(String question, String facts, List<String> history) {
        if (apiKey.isBlank()) throw new IllegalStateException("Gemini API 키가 설정되지 않았습니다.");
        try {
            Map<String, Object> body = Map.of(
                    "systemInstruction", Map.of("parts", List.of(Map.of("text", SYSTEM_PROMPT))),
                    "contents", List.of(Map.of("role", "user", "parts", List.of(Map.of("text", "[다모임 데이터]\n" + facts + "\n\n[이전 대화]\n" + (history.isEmpty() ? "(없음)" : String.join("\n", history)) + "\n\n[지금 질문]\n" + question)))),
                    "generationConfig", Map.of("temperature", 0.2, "maxOutputTokens", 500)
            );
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create("https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent"))
                    .timeout(Duration.ofSeconds(12))
                    .header("Content-Type", "application/json")
                    .header("x-goog-api-key", apiKey)
                    .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(body)))
                    .build();
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300)
                throw new IllegalStateException("Gemini 응답 오류: " + response.statusCode());
            JsonNode parts = objectMapper.readTree(response.body()).path("candidates").path(0).path("content").path("parts");
            StringBuilder answer = new StringBuilder();
            parts.forEach(part -> {
                if (part.hasNonNull("text")) answer.append(part.get("text").asText());
            });
            if (answer.isEmpty()) throw new IllegalStateException("Gemini가 답변을 생성하지 못했습니다.");
            // 프롬프트로 막아도 가끔 섞이는 마크다운 기호를 지운다 (채팅 화면에 별표가 그대로 보이므로).
            return answer.toString().replace("**", "").replaceAll("(?m)^#{1,6}\\s*", "").replace("`", "").trim();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Gemini 요청이 중단되었습니다.", e);
        } catch (Exception e) {
            throw new IllegalStateException("Gemini 답변을 불러오지 못했습니다.", e);
        }
    }
}
