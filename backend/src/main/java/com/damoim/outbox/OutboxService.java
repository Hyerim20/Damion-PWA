package com.damoim.outbox;

import org.springframework.stereotype.Service;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.context.ApplicationEventPublisher;
import com.damoim.notification.service.NotificationService;
import com.damoim.notification.entity.NotificationType;
import com.damoim.user.repository.UserRepository;
import com.damoim.sync.event.*;

import java.time.LocalDateTime;

@Service
public class OutboxService {
    private final org.springframework.kafka.core.KafkaTemplate<String, String> kafka;
    private final boolean kafkaEnabled;
    private final OutboxRepository repository;
    private final NotificationService notifications;
    private final UserRepository users;
    private final TransactionTemplate tx;
    private final ApplicationEventPublisher events;

    public OutboxService(OutboxRepository repository, NotificationService notifications, UserRepository users, TransactionTemplate tx, ApplicationEventPublisher events, org.springframework.kafka.core.KafkaTemplate<String, String> kafka, @org.springframework.beans.factory.annotation.Value("${damoim.kafka.enabled:false}") boolean kafkaEnabled) {
        this.kafka = kafka;
        this.kafkaEnabled = kafkaEnabled;
        this.repository = repository;
        this.notifications = notifications;
        this.users = users;
        this.tx = tx;
        this.events = events;
    }

    public void add(Long uid, String title, String body, String target) {
        repository.save(new OutboxEntry(uid, title, body, target));
    }

    @Scheduled(fixedDelay = 3000)
    public void deliver() {
        for (var item : repository.findTop20ByStatusAndNextAttemptAtBeforeOrderByIdAsc("PENDING", LocalDateTime.now()))
            try {
                if (kafkaEnabled) {
                    kafka.send("damoim.outbox", item.id.toString(), item.id.toString()).get(5, java.util.concurrent.TimeUnit.SECONDS);
                    tx.executeWithoutResult(t -> {
                        var o = repository.lock(item.id).orElseThrow();
                        o.nextAttemptAt = LocalDateTime.now().plusSeconds(30);
                    });
                } else process(item.id);

            } catch (Exception e) {
                tx.executeWithoutResult(t -> {
                    var o = repository.lock(item.id).orElseThrow();
                    if (!o.status.equals("PENDING")) return;
                    o.attempts++;
                    o.nextAttemptAt = LocalDateTime.now().plusSeconds(Math.min(300, 5L << Math.min(o.attempts, 5)));
                    if (o.attempts >= 8) o.status = "DEAD";
                });
            }
    }

    public void process(Long id) {
        tx.executeWithoutResult(t -> {
            var o = repository.lock(id).orElseThrow();
            if (!o.status.equals("PENDING")) return;
            notifications.create(users.findById(o.userId).orElseThrow(), o.title, o.body, NotificationType.EVENT, o.target);
            events.publishEvent(PublicDataChangedEvent.of(SyncDomain.EVENT, "UPDATED", null));
            events.publishEvent(AdminDataChangedEvent.of(SyncDomain.PARTICIPATION, "UPDATED", null));
            events.publishEvent(AdminDataChangedEvent.of(SyncDomain.DASHBOARD, "UPDATED", null));
            o.status = "DONE";
        });
    }
}
