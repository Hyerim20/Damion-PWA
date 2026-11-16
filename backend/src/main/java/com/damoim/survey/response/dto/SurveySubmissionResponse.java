package com.damoim.survey.response.dto;

import com.damoim.survey.response.entity.SurveySubmission;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.time.LocalDateTime;
import java.util.Map;

public record SurveySubmissionResponse(Long id, Long surveyId, Long userId, String userName,
                                       Map<String, String> answers, LocalDateTime submittedAt) {
    private static final ObjectMapper MAPPER = new ObjectMapper();

    public static SurveySubmissionResponse from(SurveySubmission s) {
        Map<String, String> a = Map.of();
        try {
            a = MAPPER.readValue(s.getAnswersJson(), new TypeReference<Map<String, String>>() {
            });
        } catch (Exception ignored) {
        }
        return new SurveySubmissionResponse(s.getId(), s.getSurvey().getId(), s.getUser().getId(), s.getUser().getName(), a, s.getSubmittedAt());
    }
}
