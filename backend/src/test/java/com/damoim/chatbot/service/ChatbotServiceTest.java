package com.damoim.chatbot.service;

import com.damoim.event.entity.Event;
import com.damoim.event.repository.EventRepository;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class ChatbotServiceTest {
    @Test
    void returnsOneGeminiAnswerBuiltFromDatabaseFacts() {
        GeminiClient gemini = mock(GeminiClient.class);
        EventRepository events = mock(EventRepository.class);
        when(events.findAll()).thenReturn(List.of());
        when(gemini.generate(eq("자유 질문"), contains("환불 규정"), eq(List.of("사용자: 안녕")))).thenReturn("생성 답변");
        var answer = new ChatbotService(gemini, events).answer("자유 질문", List.of("사용자: 안녕"));
        assertEquals("GEMINI", answer.source());
        assertEquals("생성 답변", answer.text());
    }

    @Test
    void factsSayWhenNoEventIsRegistered() {
        EventRepository events = mock(EventRepository.class);
        when(events.findAll()).thenReturn(List.of());
        String facts = new ChatbotService(mock(GeminiClient.class), events).facts(LocalDateTime.of(2026, 11, 17, 9, 0));
        assertTrue(facts.contains("오늘: 2026년 11월 17일"));
        assertTrue(facts.contains("미래관 305-4호"));
        assertTrue(facts.contains("(없음)"));
    }

    @Test
    void fallsBackWhenGeminiFails() {
        GeminiClient gemini = mock(GeminiClient.class);
        EventRepository events = mock(EventRepository.class);
        when(gemini.generate(any(), any(), any())).thenThrow(new IllegalStateException("down"));
        var answer = new ChatbotService(gemini, events).answer("질문", null);
        assertEquals("FALLBACK", answer.source());
        assertFalse(answer.resolved());
    }

    @Test
    void monthSummarySeparatesEventsOpeningClosingAndOngoing() {
        Event mt = mock(Event.class), capstone = mock(Event.class), fee = mock(Event.class);
        when(mt.getTitle()).thenReturn("MT");
        when(mt.getStatus()).thenReturn(com.damoim.event.entity.EventStatus.OPEN);
        when(mt.getStartAt()).thenReturn(LocalDateTime.of(2026, 9, 29, 23, 54));
        when(mt.getEndAt()).thenReturn(LocalDateTime.of(2026, 9, 30, 23, 54));
        when(mt.getApplyEndAt()).thenReturn(LocalDateTime.of(2026, 11, 20, 23, 54));
        when(capstone.getTitle()).thenReturn("캡스톤디자인 발표");
        when(capstone.getStatus()).thenReturn(com.damoim.event.entity.EventStatus.CLOSED);
        when(capstone.getStartAt()).thenReturn(LocalDateTime.of(2026, 11, 19, 11, 54));
        when(capstone.getEndAt()).thenReturn(LocalDateTime.of(2026, 12, 23, 11, 54));
        when(capstone.getApplyEndAt()).thenReturn(LocalDateTime.of(2026, 10, 31, 0, 0));
        when(fee.getTitle()).thenReturn("학생회비 납부");
        when(fee.getStatus()).thenReturn(com.damoim.event.entity.EventStatus.ALWAYS);
        when(fee.getStartAt()).thenReturn(LocalDateTime.of(2026, 9, 14, 0, 0));
        when(fee.getEndAt()).thenReturn(LocalDateTime.of(2027, 1, 14, 0, 0));
        when(fee.getApplyEndAt()).thenReturn(LocalDateTime.of(2027, 1, 14, 0, 0));
        String months = ChatbotService.months(List.of(mt, capstone, fee), java.time.YearMonth.of(2026, 11));
        assertTrue(months.contains("2026년 11월: 열리는 행사 캡스톤디자인 발표 / 신청 마감 MT / 계속 진행 중 학생회비 납부"), months);
        assertTrue(months.contains("2026년 9월: 열리는 행사 MT, 학생회비 납부"), months);
    }

    @Test
    void closedApplicationIsNotAnEndedEvent() {
        Event capstone = mock(Event.class);
        when(capstone.getStatus()).thenReturn(com.damoim.event.entity.EventStatus.CLOSED);
        when(capstone.getStartAt()).thenReturn(LocalDateTime.of(2026, 11, 19, 11, 54));
        when(capstone.getEndAt()).thenReturn(LocalDateTime.of(2026, 12, 23, 11, 54));
        LocalDateTime today = LocalDateTime.of(2026, 11, 17, 9, 0);
        assertEquals("시작 전(예정)", ChatbotService.eventState(capstone, today));
        assertEquals("신청 마감", ChatbotService.applyState(capstone, today));
    }
}
