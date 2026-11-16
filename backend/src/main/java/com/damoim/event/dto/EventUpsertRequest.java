package com.damoim.event.dto;

import com.damoim.event.entity.EventStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public record EventUpsertRequest(
        @NotBlank String title,
        @NotBlank String summary,
        String location,
        LocalDateTime startAt,
        LocalDateTime endAt,
        LocalDateTime applyStartAt,
        LocalDateTime applyEndAt,
        Integer paidPrice,
        Integer unpaidPrice,
        Integer capacity,
        boolean requireFeePaid,
        @NotNull EventStatus status,
        String badgeLabel,
        @Size(max = 1000000, message = "이벤트 이미지는 1MB 이하로 최적화해 주세요.") String imageUrl
) {
}
