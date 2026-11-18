package com.damoim.survey.response.dto;

import java.util.Map;

public record PublicSurveyResultsResponse(Long surveyId, long totalResponses, Map<String, Map<String, Long>> counts) {
}
