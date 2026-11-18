package com.damoim.spending.service;

import com.damoim.spending.dto.SpendingUpsertRequest;
import com.damoim.spending.entity.SpendingItem;
import com.damoim.spending.repository.SpendingItemRepository;
import com.damoim.sync.event.AdminDataChangedEvent;
import com.damoim.sync.event.PublicDataChangedEvent;
import com.damoim.sync.event.SyncDomain;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SpendingCommandService {
    private final SpendingItemRepository repository;
    private final ApplicationEventPublisher eventPublisher;

    public SpendingCommandService(SpendingItemRepository repository, ApplicationEventPublisher eventPublisher) {
        this.repository = repository;
        this.eventPublisher = eventPublisher;
    }

    @Transactional
    public SpendingItem create(SpendingUpsertRequest r) {
        SpendingItem saved = repository.save(new SpendingItem(r.date(), r.category(), r.title(), r.income(), r.expense(), r.proof()));
        publish("CREATED", saved.getId());
        return saved;
    }

    @Transactional
    public SpendingItem update(Long id, SpendingUpsertRequest r) {
        SpendingItem item = repository.findById(id).orElseThrow(() -> new IllegalArgumentException("사용 내역을 찾을 수 없습니다."));
        item.update(r.date(), r.category(), r.title(), r.income(), r.expense(), r.proof());
        publish("UPDATED", item.getId());
        return item;
    }

    @Transactional
    public void delete(Long id) {
        if (!repository.existsById(id)) throw new IllegalArgumentException("사용 내역을 찾을 수 없습니다.");
        repository.deleteById(id);
        publish("DELETED", id);
    }

    private void publish(String action, Long id) {
        eventPublisher.publishEvent(PublicDataChangedEvent.of(SyncDomain.SPENDING, action, id));
        eventPublisher.publishEvent(AdminDataChangedEvent.of(SyncDomain.SPENDING, action, id));
        eventPublisher.publishEvent(AdminDataChangedEvent.of(SyncDomain.DASHBOARD, action, id));
    }
}
