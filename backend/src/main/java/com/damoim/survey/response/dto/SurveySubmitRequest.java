package com.damoim.survey.response.dto;

import jakarta.validation.constraints.NotEmpty;

import java.util.Map;

public record SurveySubmitRequest(@NotEmpty Map<String, String> answers) {
}
