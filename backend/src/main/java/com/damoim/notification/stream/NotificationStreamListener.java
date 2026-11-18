package com.damoim.notification.stream;

import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class NotificationStreamListener {
    private final NotificationStreamService stream;

    public NotificationStreamListener(NotificationStreamService stream) {
        this.stream = stream;
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void afterCommit(NotificationCreatedEvent event) {
        stream.publish(event.userId(), event.notification());
    }
}
