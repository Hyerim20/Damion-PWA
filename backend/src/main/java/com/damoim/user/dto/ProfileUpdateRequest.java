package com.damoim.user.dto;

import jakarta.validation.constraints.NotBlank;

public record ProfileUpdateRequest(
        @NotBlank String name,
        @NotBlank String phone,
        String major,
        String grade
) {
}
