package com.damoim.participation.service;

import com.damoim.auth.security.CurrentUser;
import com.damoim.event.entity.Event;
import com.damoim.event.entity.EventStatus;
import com.damoim.event.repository.EventRepository;
import com.damoim.global.lock.RedisDistributedLockService;
import com.damoim.notification.entity.NotificationType;
import com.damoim.notification.service.NotificationService;
import com.damoim.participation.dto.ParticipationResponse;
import com.damoim.participation.entity.Participation;
import com.damoim.participation.entity.ParticipationStatus;
import com.damoim.participation.repository.ParticipationRepository;
import com.damoim.sync.event.AdminDataChangedEvent;
import com.damoim.sync.event.PublicDataChangedEvent;
import com.damoim.sync.event.SyncDomain;
import com.damoim.user.entity.User;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class ParticipationService {
    private static final List<ParticipationStatus> RESERVED = List.of(
            ParticipationStatus.APPLIED, ParticipationStatus.PAYMENT_REQUIRED, ParticipationStatus.PAID);
    private static final List<ParticipationStatus> CURRENT = List.of(
            ParticipationStatus.APPLIED, ParticipationStatus.PAYMENT_REQUIRED, ParticipationStatus.PAID, ParticipationStatus.WAITING);
    private final com.damoim.payment.PaymentOrderRepository orders;
    private final ParticipationRepository repository;
    private final EventRepository eventRepository;
    private final CurrentUser currentUser;
    private final NotificationService notificationService;
    private final RedisDistributedLockService lockService;
    private final TransactionTemplate transactionTemplate;
    private final ApplicationEventPublisher eventPublisher;
    private final WaitlistService waitlistService;

    public ParticipationService(ParticipationRepository repository, EventRepository eventRepository, CurrentUser currentUser,
                                NotificationService notificationService, RedisDistributedLockService lockService,
                                TransactionTemplate transactionTemplate, ApplicationEventPublisher eventPublisher,
                                com.damoim.payment.PaymentOrderRepository orders, WaitlistService waitlistService) {
        this.orders = orders;
        this.repository = repository;
        this.eventRepository = eventRepository;
        this.currentUser = currentUser;
        this.notificationService = notificationService;
        this.lockService = lockService;
        this.transactionTemplate = transactionTemplate;
        this.eventPublisher = eventPublisher;
        this.waitlistService = waitlistService;
    }

    @Transactional(readOnly = true)
    public List<ParticipationResponse> mine() {
        return repository.findByUserIdOrderByAppliedAtDesc(currentUser.requireUserId()).stream()
                .map(p -> ParticipationResponse.from(p, waitingPosition(p))).toList();
    }

    public ParticipationResponse apply(Long eventId, Integer requestedAmount) {
        return lockService.execute("lock:event:" + eventId + ":apply", Duration.ofSeconds(5), () ->
                transactionTemplate.execute(status -> doApply(eventId, requestedAmount)));
    }

    private ParticipationResponse doApply(Long eventId, Integer requestedAmount) {
        User user = currentUser.requireUser();
        Event event = eventRepository.lock(eventId).orElseThrow(() -> new IllegalArgumentException("이벤트를 찾을 수 없습니다."));
        if (!user.isIdentityVerified()) throw new IllegalStateException("인증 완료 사용자만 이벤트를 신청할 수 있습니다.");
        if (event.isRequireFeePaid() && !user.isFeePaid())
            throw new IllegalStateException("학생회비 납부자만 신청할 수 있는 이벤트입니다.");
        if (event.getStatus() == EventStatus.CLOSED) throw new IllegalStateException("마감된 이벤트입니다.");
        LocalDateTime now = LocalDateTime.now();
        if (event.getApplyStartAt() != null && now.isBefore(event.getApplyStartAt()))
            throw new IllegalStateException("아직 신청 기간이 아닙니다.");
        if (event.getApplyEndAt() != null && now.isAfter(event.getApplyEndAt()))
            throw new IllegalStateException("신청 기간이 종료되었습니다.");
        var existing = repository.findByUserIdAndEventId(user.getId(), eventId);
        if (existing.isPresent() && CURRENT.contains(existing.get().getStatus()))
            throw new IllegalStateException("이미 신청 또는 대기 중인 이벤트입니다.");
        if (existing.isPresent() && (existing.get().getStatus() == ParticipationStatus.CANCELLED || existing.get().getStatus() == ParticipationStatus.REFUNDED) && !existing.get().isReapplyAllowed())
            throw new IllegalStateException("취소한 이벤트입니다. 관리자가 재신청을 허용하면 다시 신청할 수 있습니다.");
        int expectedAmount = user.isFeePaid() ? value(event.getPaidPrice()) : value(event.getUnpaidPrice());
        int amount = requestedAmount == null ? expectedAmount : requestedAmount;
        if (amount != expectedAmount) throw new IllegalArgumentException("현재 회원 상태에 적용되는 금액과 요청 금액이 다릅니다.");
        boolean full = event.getCapacity() != null && repository.countActiveByEvent(eventId, RESERVED) >= event.getCapacity();
        ParticipationStatus participationStatus = full ? ParticipationStatus.WAITING :
                amount > 0 ? ParticipationStatus.PAYMENT_REQUIRED : ParticipationStatus.APPLIED;
        Participation p;
        if (existing.isPresent()) {
            p = existing.get();
            p.reapply(participationStatus, amount);
        } else {
            p = repository.save(new Participation(user, event, participationStatus, amount));
        }
        Integer position = participationStatus == ParticipationStatus.WAITING ? waitingPosition(p) : null;
        if (participationStatus == ParticipationStatus.WAITING) {
            notificationService.create(user, event.getTitle() + " 대기 신청 완료", "현재 대기 " + position + "번입니다. 취소 자리가 생기면 자동으로 알려드립니다.", NotificationType.EVENT, "/mypage/applications");
        } else if (participationStatus == ParticipationStatus.PAYMENT_REQUIRED) {
            notificationService.create(user, event.getTitle() + " 자리 확보", "10분 안에 결제를 완료하면 신청이 확정됩니다.", NotificationType.EVENT, "/payments/" + eventId);
        } else {
            notificationService.create(user, event.getTitle() + " 신청 완료", "신청 내역에서 상태를 확인할 수 있습니다.", NotificationType.EVENT, "/mypage/applications");
        }
        publish(eventId, participationStatus.name());
        return ParticipationResponse.from(p, position);
    }

    @Transactional
    public ParticipationResponse cancel(Long eventId, Integer requestedRefundAmount) {
        User user = currentUser.requireUser();
        Participation p = repository.findByUserIdAndEventId(user.getId(), eventId).orElseThrow(() -> new IllegalArgumentException("신청 내역을 찾을 수 없습니다."));
        if (!CURRENT.contains(p.getStatus())) throw new IllegalStateException("취소 가능한 신청 상태가 아닙니다.");
        ParticipationStatus previous = p.getStatus();
        var activeOrder = orders.findByActiveKey(user.getId() + ":" + eventId);
        if (activeOrder.isPresent() && activeOrder.get().status.equals("READY"))
            activeOrder.get().expireReservation("사용자가 결제 전 신청을 취소했습니다.");
        else if (activeOrder.isPresent()) throw new IllegalStateException("결제 주문의 취소 API를 이용해 주세요.");
        int refund = previous == ParticipationStatus.PAID
                ? com.damoim.payment.RefundPolicy.amount(p.getAmount(), p.getEvent().getStartAt(), LocalDateTime.now()) : 0;
        p.cancel(refund);
        notificationService.create(user, p.getEvent().getTitle() + " 신청 취소 완료", refund + "원 환불 요청이 접수되었습니다.", NotificationType.REFUND, "/mypage/cancellations");
        publish(eventId, "CANCELLED");
        if (previous != ParticipationStatus.WAITING) waitlistService.promoteNext(p.getEvent());
        return ParticipationResponse.from(p);
    }

    private void publish(Long eventId, String action) {
        eventPublisher.publishEvent(PublicDataChangedEvent.of(SyncDomain.EVENT, action, eventId));
        eventPublisher.publishEvent(AdminDataChangedEvent.of(SyncDomain.PARTICIPATION, action, eventId));
        eventPublisher.publishEvent(AdminDataChangedEvent.of(SyncDomain.DASHBOARD, action, eventId));
    }

    private int value(Integer v) {
        return v == null ? 0 : v;
    }

    private Integer waitingPosition(Participation participation) {
        if (participation.getStatus() != ParticipationStatus.WAITING) return null;
        var waiting = repository.findByEventIdAndStatusOrderByAppliedAtAsc(participation.getEvent().getId(), ParticipationStatus.WAITING);
        for (int i = 0; i < waiting.size(); i++) if (waiting.get(i).getId().equals(participation.getId())) return i + 1;
        return null;
    }
}
