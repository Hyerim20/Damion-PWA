package com.damoim.event.service;

import com.damoim.event.entity.EventStatus;
import com.damoim.event.repository.EventRepository;
import com.damoim.sync.event.AdminDataChangedEvent;
import com.damoim.sync.event.PublicDataChangedEvent;
import com.damoim.sync.event.SyncDomain;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class EventLifecycleService {
    private final EventRepository repository;
    private final ApplicationEventPublisher publisher;

    public EventLifecycleService(EventRepository repository, ApplicationEventPublisher publisher) {
        this.repository = repository;
        this.publisher = publisher;
    }

    @Scheduled(initialDelay = 1000, fixedDelay = 10000)
    @Transactional
    public void refresh() {
        LocalDateTime now = LocalDateTime.now();
        repository.findByStatusIn(List.of(EventStatus.SCHEDULED, EventStatus.OPEN)).forEach(event -> {
            if (!event.refreshLifecycle(now)) return;
            publisher.publishEvent(PublicDataChangedEvent.of(SyncDomain.EVENT, "LIFECYCLE_CHANGED", event.getId()));
            publisher.publishEvent(AdminDataChangedEvent.of(SyncDomain.EVENT, "LIFECYCLE_CHANGED", event.getId()));
            publisher.publishEvent(AdminDataChangedEvent.of(SyncDomain.DASHBOARD, "LIFECYCLE_CHANGED", event.getId()));
        });
    }
}
