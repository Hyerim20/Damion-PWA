package com.damoim.participation.admin.dto;

import com.damoim.participation.entity.Participation;

import java.time.LocalDateTime;

public record AdminParticipationResponse(
        Long id,
        Long userId,
        String userName,
        String studentId,
        boolean feePaid,
        boolean identityVerified,
        Long eventId,
        String eventTitle,
        String status,
        LocalDateTime appliedAt,
        LocalDateTime cancelledAt,
        int amount,
        Integer refundAmount,
        Integer waitingPosition,
        LocalDateTime paymentDeadline,
        boolean reapplyAllowed
) {
    public static AdminParticipationResponse from(Participation p) {
        return from(p, null);
    }

    public static AdminParticipationResponse from(Participation p, Integer waitingPosition) {
        return new AdminParticipationResponse(
                p.getId(), p.getUser().getId(), p.getUser().getName(), p.getUser().getStudentId(),
                p.getUser().isFeePaid(), p.getUser().isIdentityVerified(),
                p.getEvent().getId(), p.getEvent().getTitle(), p.getStatus().name(),
                p.getAppliedAt(), p.getCancelledAt(), p.getAmount(), p.getRefundAmount(),
                waitingPosition, p.getPaymentDeadline(), p.isReapplyAllowed()
        );
    }
}
