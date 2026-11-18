package com.damoim.participation.dto;

import com.damoim.participation.entity.Participation;

import java.time.LocalDateTime;

public record ParticipationResponse(
        Long id, Long eventId, String title, String status, LocalDateTime appliedAt,
        LocalDateTime cancelledAt, int amount, Integer refundAmount, String imageUrl,
        Integer waitingPosition, LocalDateTime paymentDeadline, boolean reapplyAllowed
) {
    public static ParticipationResponse from(Participation p) {
        return from(p, null);
    }

    public static ParticipationResponse from(Participation p, Integer waitingPosition) {
        return new ParticipationResponse(p.getId(), p.getEvent().getId(), p.getEvent().getTitle(), p.getStatus().name(),
                p.getAppliedAt(), p.getCancelledAt(), p.getAmount(), p.getRefundAmount(), p.getEvent().getImageUrl(),
                waitingPosition, p.getPaymentDeadline(), p.isReapplyAllowed());
    }
}
