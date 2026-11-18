package com.damoim.outbox;

import org.springframework.stereotype.Component;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.kafka.annotation.KafkaListener;

@Component
@ConditionalOnProperty(name = "damoim.kafka.enabled", havingValue = "true")
public class KafkaOutboxConsumer {
    private final OutboxService outbox;

    public KafkaOutboxConsumer(OutboxService outbox) {
        this.outbox = outbox;
    }

    @KafkaListener(topics = "damoim.outbox")
    public void consume(String id) {
        outbox.process(Long.valueOf(id));
    }
}
