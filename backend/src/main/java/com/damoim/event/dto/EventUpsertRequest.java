package com.damoim.event.dto;

import com.damoim.event.entity.EventStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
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
    String imageUrl
) {}
