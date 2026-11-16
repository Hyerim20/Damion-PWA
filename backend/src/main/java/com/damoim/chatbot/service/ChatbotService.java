package com.damoim.chatbot.service;

import com.damoim.chatbot.dto.ChatbotResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class ChatbotService {
    private static final Logger log = LoggerFactory.getLogger(ChatbotService.class);
    private final GeminiClient gemini;

    public ChatbotService(GeminiClient gemini) { this.gemini = gemini; }

    public ChatbotResponse answer(String question) {
        try {
            return new ChatbotResponse(gemini.generate(question), true, "GEMINI");
        } catch (RuntimeException e) {
            log.warn("Gemini 답변 생성 실패: {}", e.getMessage());
            return new ChatbotResponse("질문을 정확히 이해하지 못했어요. 학생회 상담으로 연결해 드릴까요?", false, "FALLBACK");
        }
    }
}
