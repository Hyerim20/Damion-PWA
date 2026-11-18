package com.damoim.calendar.dto;

import com.damoim.calendar.entity.CalendarItemType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

public record CalendarUpsertRequest(
        @NotBlank String title,
        @NotNull LocalDateTime startsAt,
        LocalDateTime endsAt,
        @NotNull CalendarItemType type
) {
}
