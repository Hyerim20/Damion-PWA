package com.damoim.outbox;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "outbox_entries")
public class OutboxEntry {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    public Long userId;
    public String title;
    public String body;
    public String target;
    public String status = "PENDING";
    public int attempts;
    public LocalDateTime nextAttemptAt = LocalDateTime.now();

    protected OutboxEntry() {
    }

    public OutboxEntry(Long uid, String title, String body, String target) {
        userId = uid;
        this.title = title;
        this.body = body;
        this.target = target;
    }
}
