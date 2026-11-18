package com.damoim.participation.admin.service;

import com.damoim.participation.admin.dto.AdminParticipationResponse;
import com.damoim.participation.entity.ParticipationStatus;
import com.damoim.participation.repository.ParticipationRepository;
import com.damoim.notification.entity.NotificationType;
import com.damoim.notification.service.NotificationService;
import com.damoim.payment.PaymentOrderRepository;
import com.damoim.sync.event.AdminDataChangedEvent;
import com.damoim.sync.event.SyncDomain;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@Transactional(readOnly = true)
public class AdminParticipationService {
    private final ParticipationRepository repository;
    private final PaymentOrderRepository orders;
    private final NotificationService notifications;
    private final ApplicationEventPublisher events;

    public AdminParticipationService(ParticipationRepository repository, PaymentOrderRepository orders,
                                     NotificationService notifications, ApplicationEventPublisher events) {
        this.repository = repository;
        this.orders = orders;
        this.notifications = notifications;
        this.events = events;
    }

    public List<AdminParticipationResponse> all(Long eventId) {
        List<com.damoim.participation.entity.Participation> rows = repository.findAll().stream()
                .filter(p -> eventId == null || p.getEvent().getId().equals(eventId))
                .sorted(Comparator.comparing(com.damoim.participation.entity.Participation::getAppliedAt).reversed())
                .toList();
        Map<Long, Integer> positions = new HashMap<>();
        Map<Long, Integer> nextPosition = new HashMap<>();
        rows.stream().filter(p -> p.getStatus() == ParticipationStatus.WAITING)
                .sorted(Comparator.comparing((com.damoim.participation.entity.Participation p) -> p.getEvent().getId())
                        .thenComparing(com.damoim.participation.entity.Participation::getAppliedAt))
                .forEachOrdered(p -> positions.put(p.getId(), nextPosition.merge(p.getEvent().getId(), 1, Integer::sum)));
        return rows.stream().map(p -> AdminParticipationResponse.from(p, positions.get(p.getId()))).toList();
    }

    public List<AdminParticipationResponse> cancellations() {
        return repository.findAll().stream()
                .filter(p -> p.getStatus() == ParticipationStatus.CANCELLED || p.getStatus() == ParticipationStatus.REFUNDED)
                .sorted(Comparator.comparing(com.damoim.participation.entity.Participation::getCancelledAt, Comparator.nullsLast(Comparator.naturalOrder())).reversed())
                .map(AdminParticipationResponse::from)
                .toList();
    }

    @Transactional
    public AdminParticipationResponse allowReapply(Long participationId) {
        var participation = repository.lock(participationId)
                .orElseThrow(() -> new IllegalArgumentException("신청 내역을 찾을 수 없습니다."));
        if (participation.isReapplyAllowed()) return AdminParticipationResponse.from(participation);
        participation.allowReapply();
        orders.findByActiveKey(participation.getUser().getId() + ":" + participation.getEvent().getId())
                .ifPresent(order -> order.releaseForReapply());
        notifications.create(participation.getUser(), participation.getEvent().getTitle() + " 재신청 허용",
                "관리자가 재신청을 허용했습니다. 이벤트 상세에서 다시 신청해 주세요.",
                NotificationType.EVENT, "/events/" + participation.getEvent().getId());
        events.publishEvent(AdminDataChangedEvent.of(SyncDomain.PARTICIPATION, "REAPPLY_ALLOWED", participation.getEvent().getId()));
        return AdminParticipationResponse.from(participation);
    }
}
