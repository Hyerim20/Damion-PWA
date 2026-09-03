package com.damoim.participation.dto;

import com.damoim.participation.entity.Participation;
import java.time.LocalDateTime;

public record ParticipationResponse(
    Long id, Long eventId, String title, String status, LocalDateTime appliedAt,
    LocalDateTime cancelledAt, int amount, Integer refundAmount, String imageUrl
) {
    public static ParticipationResponse from(Participation p) {
        return new ParticipationResponse(p.getId(), p.getEvent().getId(), p.getEvent().getTitle(), p.getStatus().name(),
            p.getAppliedAt(), p.getCancelledAt(), p.getAmount(), p.getRefundAmount(), p.getEvent().getImageUrl());
    }
}
