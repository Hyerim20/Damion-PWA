package com.damoim.chatbot.service;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class ChatbotServiceTest {
    @Test
    void returnsOneGeminiAnswer() {
        GeminiClient gemini = mock(GeminiClient.class);
        when(gemini.generate("자유 질문")).thenReturn("생성 답변");
        var answer = new ChatbotService(gemini).answer("자유 질문");
        assertEquals("GEMINI", answer.source());
        assertEquals("생성 답변", answer.text());
    }
}
