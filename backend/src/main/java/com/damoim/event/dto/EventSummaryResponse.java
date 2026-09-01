package com.damoim.event.dto;

import com.damoim.event.entity.Event;
import java.time.LocalDateTime;

public record EventSummaryResponse(
    Long id,
    String title,
    String summary,
    String location,
    LocalDateTime startAt,
    LocalDateTime endAt,
    LocalDateTime applyEndAt,
    Integer paidPrice,
    Integer unpaidPrice,
    Integer capacity,
    String status,
    String badgeLabel,
    String imageUrl
) {
    public static EventSummaryResponse from(Event event) {
        return new EventSummaryResponse(
            event.getId(), event.getTitle(), event.getSummary(), event.getLocation(),
            event.getStartAt(), event.getEndAt(), event.getApplyEndAt(), event.getPaidPrice(),
            event.getUnpaidPrice(), event.getCapacity(), event.getStatus().name(),
            event.getBadgeLabel(), event.getImageUrl()
        );
    }
}
