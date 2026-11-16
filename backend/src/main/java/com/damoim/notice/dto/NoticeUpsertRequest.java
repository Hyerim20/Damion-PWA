package com.damoim.notice.dto;

import jakarta.validation.constraints.NotBlank;

public record NoticeUpsertRequest(
        @NotBlank String title,
        @NotBlank String content,
        boolean pinned,
        String category,
        String imageUrl
) {
}
