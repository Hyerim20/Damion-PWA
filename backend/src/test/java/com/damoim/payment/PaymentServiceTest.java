package com.damoim.payment;

import org.junit.jupiter.api.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.damoim.auth.security.CurrentUser;
import com.damoim.event.repository.EventRepository;
import com.damoim.participation.repository.ParticipationRepository;
import com.damoim.user.repository.UserRepository;
import com.damoim.outbox.OutboxService;
import com.damoim.participation.service.WaitlistService;
import org.springframework.transaction.support.*;

import java.util.*;
import java.time.*;

class PaymentServiceTest {
    PaymentOrderRepository orders;
    PaymentGateway gateway;
    PaymentService service;
    PaymentOrder order;

    @BeforeEach
    void setup() {
        orders = mock(PaymentOrderRepository.class);
        gateway = mock(PaymentGateway.class);
        var current = mock(CurrentUser.class);
        when(current.requireUserId()).thenReturn(1L);
        var tx = new TransactionTemplate() {
            @Override
            public <T> T execute(TransactionCallback<T> callback) {
                return callback.doInTransaction(new SimpleTransactionStatus());
            }
        };
        service = new PaymentService(orders, mock(EventRepository.class), mock(ParticipationRepository.class), mock(UserRepository.class), current, tx, gateway, mock(OutboxService.class), mock(WaitlistService.class), mock(org.springframework.context.ApplicationEventPublisher.class));
        order = new PaymentOrder(1L, 2L, 30000);
        when(orders.findById(order.id)).thenReturn(Optional.of(order));
        when(orders.lock(order.id)).thenReturn(Optional.of(order));
    }

    @Test
    void wrongAmountNeverCallsProvider() {
        assertThrows(IllegalArgumentException.class, () -> service.confirm(order.id, "pay_key", 1));
        verifyNoInteractions(gateway);
    }

    @Test
    void timeoutKeepsSeatAndPreventsDuplicateApproval() {
        when(gateway.confirm(order.id, "pay_key", 30000)).thenThrow(new IllegalStateException("timeout"));
        assertEquals("UNKNOWN", service.confirm(order.id, "pay_key", 30000).status);
        assertNotNull(order.activeKey);
        service.confirm(order.id, "pay_key", 30000);
        verify(gateway, times(1)).confirm(order.id, "pay_key", 30000);
    }

    @Test
    void completedOrderIsIdempotent() {
        order.status = "DONE";
        assertEquals("DONE", service.confirm(order.id, "pay_key", 30000).status);
        verifyNoInteractions(gateway);
    }

    @Test
    void expiredReservationCannotApprove() {
        order.expiresAt = LocalDateTime.now().minusSeconds(1);
        assertThrows(IllegalStateException.class, () -> service.confirm(order.id, "pay_key", 30000));
        verifyNoInteractions(gateway);
    }

    @Test
    void refundBoundary() {
        var start = LocalDateTime.of(2026, 10, 10, 10, 0);
        assertEquals(30000, RefundPolicy.amount(30000, start, start.minusDays(7)));
        assertEquals(21000, RefundPolicy.amount(30000, start, start.minusDays(1)));
        assertEquals(0, RefundPolicy.amount(30000, start, start));
    }
}
