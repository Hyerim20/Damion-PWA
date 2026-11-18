package com.damoim.survey.response.dto;

import java.util.List;
import java.util.Map;

public record SurveyResultsResponse(Long surveyId, long totalResponses, Map<String, Map<String, Long>> counts,
                                    List<SurveySubmissionResponse> submissions) {
}
