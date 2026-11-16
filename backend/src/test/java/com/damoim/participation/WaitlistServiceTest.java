package com.damoim.participation;

import com.damoim.event.entity.Event;
import com.damoim.event.entity.EventStatus;
import com.damoim.event.repository.EventRepository;
import com.damoim.global.lock.RedisDistributedLockService;
import com.damoim.notification.service.NotificationService;
import com.damoim.participation.entity.Participation;
import com.damoim.participation.entity.ParticipationStatus;
import com.damoim.participation.repository.ParticipationRepository;
import com.damoim.participation.service.WaitlistService;
import com.damoim.payment.PaymentOrderRepository;
import com.damoim.user.entity.User;
import com.damoim.user.entity.UserRole;
import org.junit.jupiter.api.Test;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class WaitlistServiceTest {
    @Test
    void oneCancellationPromotesOnlyTheOldestWaiter() {
        ParticipationRepository participations = mock(ParticipationRepository.class);
        NotificationService notifications = mock(NotificationService.class);
        ApplicationEventPublisher publisher = mock(ApplicationEventPublisher.class);
        Event event = new Event("정원 행사", "설명", "학생회관", LocalDateTime.now().plusDays(5),
                LocalDateTime.now().plusDays(5).plusHours(1), LocalDateTime.now().minusDays(1), LocalDateTime.now().plusDays(2),
                0, 0, 1, false, EventStatus.OPEN, "모집", "/assets/home/logo.png");
        ReflectionTestUtils.setField(event, "id", 7L);
        User firstUser = new User("first@seoultech.ac.kr", "encoded", "첫번째", "20260001", "010-0000-0001",
                "컴퓨터공학과", "1", UserRole.STUDENT, true, true);
        Participation first = new Participation(firstUser, event, ParticipationStatus.WAITING, 0);
        when(participations.findFirstByEventIdAndStatusOrderByAppliedAtAsc(7L, ParticipationStatus.WAITING))
                .thenReturn(Optional.of(first));
        WaitlistService service = new WaitlistService(participations, mock(PaymentOrderRepository.class),
                mock(EventRepository.class), notifications, mock(RedisDistributedLockService.class),
                mock(TransactionTemplate.class), publisher);

        service.promoteNext(event);

        assertEquals(ParticipationStatus.APPLIED, first.getStatus());
        verify(participations, times(1)).findFirstByEventIdAndStatusOrderByAppliedAtAsc(7L, ParticipationStatus.WAITING);
        verify(notifications, times(1)).create(eq(firstUser), any(), any(), any(), any());
    }
}
