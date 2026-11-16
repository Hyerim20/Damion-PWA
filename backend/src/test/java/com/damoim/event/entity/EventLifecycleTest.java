package com.damoim.event.entity;

import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;

class EventLifecycleTest {
    private Event event(LocalDateTime start, LocalDateTime end, EventStatus status) {
        return new Event("테스트 이벤트", "설명", "장소", start.plusDays(1), start.plusDays(2),
                start, end, 0, 0, 10, false, status, "모집", "");
    }

    @Test
    void scheduledEventOpensAndThenClosesAtApplicationBoundaries() {
        LocalDateTime start = LocalDateTime.now().plusHours(1);
        LocalDateTime end = start.plusDays(1);
        Event event = event(start, end, EventStatus.OPEN);
        assertEquals(EventStatus.SCHEDULED, event.getStatus());
        assertTrue(event.refreshLifecycle(start));
        assertEquals(EventStatus.OPEN, event.getStatus());
        assertTrue(event.refreshLifecycle(end.plusNanos(1)));
        assertEquals(EventStatus.CLOSED, event.getStatus());
    }


    @Test
    void extendingAnAutomaticallyClosedScheduleRecalculatesItsStatus() {
        LocalDateTime now = LocalDateTime.now();
        Event event = event(now.minusDays(2), now.minusDays(1), EventStatus.OPEN);
        assertEquals(EventStatus.CLOSED, event.getStatus());

        LocalDateTime newStart = now.plusHours(1);
        LocalDateTime newEnd = now.plusDays(2);
        event.update("테스트 이벤트", "설명", "장소", newStart.plusDays(1), newStart.plusDays(2),
                newStart, newEnd, 0, 0, 10, false, EventStatus.CLOSED, "모집", "");

        assertEquals(EventStatus.SCHEDULED, event.getStatus());
    }

    @Test
    void extendingAnAutomaticallyClosedScheduleOpensWhenTheNewPeriodHasStarted() {
        LocalDateTime now = LocalDateTime.now();
        Event event = event(now.minusDays(2), now.minusDays(1), EventStatus.OPEN);
        assertEquals(EventStatus.CLOSED, event.getStatus());

        event.update("테스트 이벤트", "설명", "장소", now.plusDays(1), now.plusDays(2),
                now.minusHours(1), now.plusDays(2), 0, 0, 10, false, EventStatus.CLOSED, "모집", "");

        assertEquals(EventStatus.OPEN, event.getStatus());
    }

    @Test
    void manualClosedAndAlwaysEventsAreNotChanged() {
        LocalDateTime start = LocalDateTime.now().minusDays(2);
        LocalDateTime end = LocalDateTime.now().minusDays(1);
        Event closed = event(start, end, EventStatus.CLOSED);
        Event always = event(start, end, EventStatus.ALWAYS);
        assertFalse(closed.refreshLifecycle(LocalDateTime.now()));
        assertFalse(always.refreshLifecycle(LocalDateTime.now()));
        assertEquals(EventStatus.CLOSED, closed.getStatus());
        assertEquals(EventStatus.ALWAYS, always.getStatus());
    }
}
