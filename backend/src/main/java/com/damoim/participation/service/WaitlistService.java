package com.damoim.participation.service;

import com.damoim.event.entity.Event;
import com.damoim.event.repository.EventRepository;
import com.damoim.global.lock.RedisDistributedLockService;
import com.damoim.notification.entity.NotificationType;
import com.damoim.notification.service.NotificationService;
import com.damoim.participation.entity.Participation;
import com.damoim.participation.entity.ParticipationStatus;
import com.damoim.participation.repository.ParticipationRepository;
import com.damoim.payment.PaymentOrderRepository;
import com.damoim.sync.event.AdminDataChangedEvent;
import com.damoim.sync.event.PublicDataChangedEvent;
import com.damoim.sync.event.SyncDomain;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class WaitlistService {
    private final ParticipationRepository participations;
    private final PaymentOrderRepository orders;
    private final EventRepository events;
    private final NotificationService notifications;
    private final RedisDistributedLockService locks;
    private final TransactionTemplate transactions;
    private final ApplicationEventPublisher publisher;

    public WaitlistService(ParticipationRepository participations, PaymentOrderRepository orders,
                           EventRepository events, NotificationService notifications,
                           RedisDistributedLockService locks, TransactionTemplate transactions,
                           ApplicationEventPublisher publisher) {
        this.participations = participations;
        this.orders = orders;
        this.events = events;
        this.notifications = notifications;
        this.locks = locks;
        this.transactions = transactions;
        this.publisher = publisher;
    }

    @Transactional
    public Optional<Participation> promoteNext(Event event) {
        Optional<Participation> next = participations.findFirstByEventIdAndStatusOrderByAppliedAtAsc(
                event.getId(), ParticipationStatus.WAITING);
        next.ifPresent(participation -> {
            LocalDateTime now = LocalDateTime.now();
            participation.promote(now);
            boolean paymentRequired = participation.getStatus() == ParticipationStatus.PAYMENT_REQUIRED;
            notifications.create(participation.getUser(), event.getTitle() + " 대기 순번 승급",
                    paymentRequired
                            ? "자리가 배정되었습니다. 10분 안에 결제를 완료해 주세요."
                            : "취소 자리가 발생해 신청이 자동으로 확정되었습니다.",
                    NotificationType.EVENT,
                    paymentRequired ? "/payments/" + event.getId() : "/mypage/applications");
            publish(event.getId(), paymentRequired ? "PAYMENT_REQUIRED" : "PROMOTED");
        });
        return next;
    }

    @Scheduled(fixedDelay = 10000)
    public void expirePaymentOffers() {
        LocalDateTime now = LocalDateTime.now();
        for (Participation candidate : participations.findTop20ByStatusAndPaymentDeadlineBeforeOrderByPaymentDeadlineAsc(
                ParticipationStatus.PAYMENT_REQUIRED, now)) {
            try {
                locks.execute("lock:event:" + candidate.getEvent().getId() + ":apply", Duration.ofSeconds(5), () -> {
                    transactions.executeWithoutResult(status -> expireOne(candidate.getId(), now));
                    return null;
                });
            } catch (Exception ignored) {
                // 다음 주기에 다시 확인한다. 잠금 실패로 같은 자리를 두 명에게 주지 않는다.
            }
        }
    }

    private void expireOne(Long participationId, LocalDateTime now) {
        Participation participation = participations.lock(participationId).orElse(null);
        if (participation == null || participation.getStatus() != ParticipationStatus.PAYMENT_REQUIRED
                || participation.getPaymentDeadline() == null || participation.getPaymentDeadline().isAfter(now))
            return;

        var activeOrder = orders.findByActiveKey(participation.getUser().getId() + ":" + participation.getEvent().getId());
        if (activeOrder.isPresent() && !activeOrder.get().status.equals("READY")) return;
        activeOrder.ifPresent(order -> order.expireReservation("대기 승급 후 결제 시간이 만료되었습니다."));

        Event event = events.lock(participation.getEvent().getId()).orElseThrow();
        participation.cancel(0);
        notifications.create(participation.getUser(), event.getTitle() + " 결제 시간 만료",
                "10분 내 결제가 완료되지 않아 다음 대기자에게 자리가 넘어갔습니다.",
                NotificationType.EVENT, "/mypage/applications");
        publish(event.getId(), "PAYMENT_EXPIRED");
        promoteNext(event);
    }

    private void publish(Long eventId, String action) {
        publisher.publishEvent(PublicDataChangedEvent.of(SyncDomain.EVENT, action, eventId));
        publisher.publishEvent(AdminDataChangedEvent.of(SyncDomain.PARTICIPATION, action, eventId));
        publisher.publishEvent(AdminDataChangedEvent.of(SyncDomain.DASHBOARD, action, eventId));
    }
}
