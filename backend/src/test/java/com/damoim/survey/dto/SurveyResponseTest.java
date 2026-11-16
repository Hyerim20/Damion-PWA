package com.damoim.survey.dto;

import com.damoim.survey.entity.Survey;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.assertEquals;

class SurveyResponseTest {
    private final LocalDateTime start = LocalDateTime.of(2026, 9, 21, 10, 0), end = LocalDateTime.of(2026, 9, 21, 18, 0);

    @Test
    void derivesLifecycleFromParticipationPeriod() {
        var survey = new Survey("설문", "설명", start, end, "OPEN", 0);
        assertEquals("SCHEDULED", SurveyResponse.from(survey, start.minusSeconds(1)).status());
        assertEquals("OPEN", SurveyResponse.from(survey, start).status());
        assertEquals("CLOSED", SurveyResponse.from(survey, end.plusSeconds(1)).status());
    }

    @Test
    void manualCloseOverridesDates() {
        var survey = new Survey("설문", "설명", start, end, "CLOSED", 0);
        assertEquals("CLOSED", SurveyResponse.from(survey, start.plusHours(1)).status());
    }
}
