package com.damoim.participation;

import com.damoim.event.entity.Event;
import com.damoim.event.entity.EventStatus;
import com.damoim.participation.entity.Participation;
import com.damoim.participation.entity.ParticipationStatus;
import com.damoim.user.entity.User;
import com.damoim.user.entity.UserRole;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;

class ParticipationWaitlistTest {
    private final User user = new User("student@seoultech.ac.kr", "encoded", "학생", "20260001", "010-0000-0000",
            "컴퓨터공학과", "1", UserRole.STUDENT, true, true);
    private final Event event = new Event("캡스톤 행사", "설명", "체육관", LocalDateTime.now().plusDays(20),
            LocalDateTime.now().plusDays(20).plusHours(2), LocalDateTime.now().minusDays(1), LocalDateTime.now().plusDays(10),
            10000, 20000, 1, false, EventStatus.OPEN, "모집중", "/assets/home/logo.png");

    @Test
    void paidWaiterGetsOneTenMinutePaymentOffer() {
        Participation participation = new Participation(user, event, ParticipationStatus.WAITING, 10000);
        LocalDateTime promotedAt = LocalDateTime.of(2026, 9, 16, 12, 0);

        participation.promote(promotedAt);

        assertEquals(ParticipationStatus.PAYMENT_REQUIRED, participation.getStatus());
        assertEquals(promotedAt.plusMinutes(10), participation.getPaymentDeadline());
        assertThrows(IllegalStateException.class, () -> participation.promote(promotedAt.plusSeconds(1)));
    }

    @Test
    void cancelledParticipationCanOnlyBeReusedAfterAdminApproval() {
        Participation participation = new Participation(user, event, ParticipationStatus.APPLIED, 0);
        participation.cancel(0);

        assertThrows(IllegalStateException.class, () -> participation.reapply(ParticipationStatus.APPLIED, 0));

        participation.allowReapply();
        assertTrue(participation.isReapplyAllowed());
        participation.reapply(ParticipationStatus.PAYMENT_REQUIRED, 10000);

        assertEquals(ParticipationStatus.PAYMENT_REQUIRED, participation.getStatus());
        assertEquals(10000, participation.getAmount());
        assertFalse(participation.isReapplyAllowed());
        assertNull(participation.getCancelledAt());
        assertNotNull(participation.getPaymentDeadline());
    }

    @Test
    void freeWaiterIsConfirmedWithoutPayment() {
        Participation participation = new Participation(user, event, ParticipationStatus.WAITING, 0);

        participation.promote(LocalDateTime.now());

        assertEquals(ParticipationStatus.APPLIED, participation.getStatus());
        assertNull(participation.getPaymentDeadline());
    }
}
