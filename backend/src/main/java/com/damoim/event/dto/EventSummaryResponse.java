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
        LocalDateTime applyStartAt,
        LocalDateTime applyEndAt,
        Integer paidPrice,
        Integer unpaidPrice,
        Integer capacity,
        boolean requireFeePaid,
        String status,
        String badgeLabel,
        String imageUrl,
        long appliedCount
) {
    public static EventSummaryResponse from(Event event, long appliedCount) {
        return new EventSummaryResponse(
                event.getId(), event.getTitle(), event.getSummary(), event.getLocation(),
                event.getStartAt(), event.getEndAt(), event.getApplyStartAt(), event.getApplyEndAt(), event.getPaidPrice(),
                event.getUnpaidPrice(), event.getCapacity(), event.isRequireFeePaid(), event.getStatus().name(),
                event.getBadgeLabel(), event.getImageUrl(), appliedCount
        );
    }
}
