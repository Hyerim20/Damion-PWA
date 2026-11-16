package com.damoim.spending.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

public record SpendingUpsertRequest(
        @NotNull LocalDateTime date,
        @NotBlank String category,
        @NotBlank String title,
        int income,
        int expense,
        boolean proof
) {
}
