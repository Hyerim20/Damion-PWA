package com.damoim.survey.dto;

import com.damoim.survey.entity.Survey;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.time.LocalDateTime;
import java.util.List;

public record SurveyResponse(Long id, String title, String subtitle, LocalDateTime startAt, LocalDateTime endAt,
                             String status, int responses, List<SurveyQuestion> questions) {
    private static final ObjectMapper MAPPER = new ObjectMapper();

    public static SurveyResponse from(Survey s) {
        return from(s, LocalDateTime.now());
    }

    public static SurveyResponse from(Survey s, LocalDateTime now) {
        List<SurveyQuestion> questions = List.of();
        try {
            if (s.getQuestionsJson() != null && !s.getQuestionsJson().isBlank())
                questions = MAPPER.readValue(s.getQuestionsJson(), new TypeReference<List<SurveyQuestion>>() {
                });
        } catch (Exception ignored) {
        }
        return new SurveyResponse(s.getId(), s.getTitle(), s.getSubtitle(), s.getStartAt(), s.getEndAt(), effectiveStatus(s, now), s.getResponses(), questions);
    }

    private static String effectiveStatus(Survey s, LocalDateTime now) {
        String stored = s.getStatus() == null ? "OPEN" : s.getStatus().toUpperCase();
        if (!stored.equals("OPEN") && !stored.equals("SCHEDULED")) return "CLOSED";
        if (now.isBefore(s.getStartAt())) return "SCHEDULED";
        if (now.isAfter(s.getEndAt())) return "CLOSED";
        return "OPEN";
    }
}
