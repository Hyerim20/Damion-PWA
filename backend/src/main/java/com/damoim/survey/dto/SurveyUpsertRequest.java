package com.damoim.survey.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;
import java.util.List;

public record SurveyUpsertRequest(
        @NotBlank String title,
        @NotBlank String subtitle,
        @NotNull LocalDateTime startAt,
        @NotNull LocalDateTime endAt,
        String status,
        List<@Valid SurveyQuestion> questions
) {
}
