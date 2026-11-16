package com.damoim.event.service;

import com.damoim.calendar.entity.CalendarItemType;
import com.damoim.calendar.service.CalendarCommandService;
import com.damoim.event.dto.EventUpsertRequest;
import com.damoim.event.entity.Event;
import com.damoim.event.repository.EventRepository;
import com.damoim.favorite.repository.FavoriteRepository;
import com.damoim.notification.entity.NotificationType;
import com.damoim.notification.service.NotificationService;
import com.damoim.participation.repository.ParticipationRepository;
import com.damoim.sync.event.AdminDataChangedEvent;
import com.damoim.sync.event.PublicDataChangedEvent;
import com.damoim.sync.event.SyncDomain;
import com.damoim.user.entity.UserRole;
import com.damoim.user.repository.UserRepository;
import jakarta.transaction.Transactional;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;

@Service
public class EventCommandService {
    private final com.damoim.payment.PaymentOrderRepository orders;
    private final EventRepository repository;
    private final CalendarCommandService calendarCommandService;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final ParticipationRepository participationRepository;
    private final FavoriteRepository favoriteRepository;
    private final ApplicationEventPublisher eventPublisher;

    public EventCommandService(EventRepository repository, CalendarCommandService calendarCommandService,
                               UserRepository userRepository, NotificationService notificationService,
                               ParticipationRepository participationRepository, FavoriteRepository favoriteRepository,
                               ApplicationEventPublisher eventPublisher, com.damoim.payment.PaymentOrderRepository orders) {
        this.orders = orders;
        this.repository = repository;
        this.calendarCommandService = calendarCommandService;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
        this.participationRepository = participationRepository;
        this.favoriteRepository = favoriteRepository;
        this.eventPublisher = eventPublisher;
    }

    @Transactional
    public Event create(EventUpsertRequest r) {
        Event event = repository.save(new Event(r.title(), r.summary(), r.location(), r.startAt(), r.endAt(),
                r.applyStartAt(), r.applyEndAt(), r.paidPrice(), r.unpaidPrice(), r.capacity(),
                r.requireFeePaid(), r.status(), r.badgeLabel(), r.imageUrl()));
        calendarCommandService.syncEvent(event);
        userRepository.findAll().stream().filter(u -> u.getRole() == UserRole.STUDENT).forEach(u ->
                notificationService.create(u, "새 이벤트가 등록되었습니다.", event.getTitle(), NotificationType.EVENT, "/events/" + event.getId()));
        publish("CREATED", event.getId());
        return event;
    }

    @Transactional
    public Event update(Long id, EventUpsertRequest r) {
        Event event = repository.lock(id).orElseThrow(() -> new IllegalArgumentException("이벤트를 찾을 수 없습니다."));
        long occupied = participationRepository.countActiveByEvent(id, java.util.List.of(com.damoim.participation.entity.ParticipationStatus.APPLIED, com.damoim.participation.entity.ParticipationStatus.PAYMENT_REQUIRED, com.damoim.participation.entity.ParticipationStatus.PAID));
        if (r.capacity() != null && r.capacity() < occupied)
            throw new IllegalStateException("확정 참가자와 결제 중인 자리보다 정원을 줄일 수 없습니다.");
        event.update(r.title(), r.summary(), r.location(), r.startAt(), r.endAt(), r.applyStartAt(), r.applyEndAt(),
                r.paidPrice(), r.unpaidPrice(), r.capacity(), r.requireFeePaid(), r.status(), r.badgeLabel(), r.imageUrl());
        calendarCommandService.syncEvent(event);
        publish("UPDATED", event.getId());
        return event;
    }

    @Transactional
    public void delete(Long id) {
        Event event = repository.lock(id).orElseThrow(() -> new IllegalArgumentException("이벤트를 찾을 수 없습니다."));
        if (participationRepository.countByEventId(id) > 0 || orders.countByEventId(id) > 0) {
            throw new IllegalStateException("신청 이력이 있는 이벤트는 삭제할 수 없습니다. 상태를 마감으로 변경해 주세요.");
        }
        calendarCommandService.removeGenerated(CalendarItemType.EVENT, id);
        favoriteRepository.deleteByEventId(id);
        repository.delete(event);
        publish("DELETED", id);
    }

    private void publish(String action, Long id) {
        eventPublisher.publishEvent(PublicDataChangedEvent.of(SyncDomain.EVENT, action, id));
        eventPublisher.publishEvent(PublicDataChangedEvent.of(SyncDomain.CALENDAR, action, id));
        eventPublisher.publishEvent(AdminDataChangedEvent.of(SyncDomain.EVENT, action, id));
        eventPublisher.publishEvent(AdminDataChangedEvent.of(SyncDomain.DASHBOARD, action, id));
    }
}
