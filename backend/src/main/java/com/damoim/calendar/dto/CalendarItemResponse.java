package com.damoim.calendar.dto;

import com.damoim.calendar.entity.CalendarItem;

import java.time.LocalDateTime;

public record CalendarItemResponse(Long id, String title, LocalDateTime startsAt, LocalDateTime endsAt,
                                   String type, Long linkedEntityId) {
    public static CalendarItemResponse from(CalendarItem item) {
        return new CalendarItemResponse(item.getId(), item.getTitle(), item.getStartsAt(), item.getEndsAt(),
                item.getType().name(), item.getLinkedEntityId());
    }
}
