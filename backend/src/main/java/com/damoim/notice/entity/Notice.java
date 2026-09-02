package com.damoim.notice.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "notices")
public class Notice {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 160)
    private String title;
    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;
    @Column(nullable = false)
    private LocalDateTime publishedAt;
    @Column(nullable = false)
    private boolean pinned;

    protected Notice() {}

    public Notice(String title, String content, LocalDateTime publishedAt, boolean pinned) {
        this.title = title;
        this.content = content;
        this.publishedAt = publishedAt;
        this.pinned = pinned;
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getContent() { return content; }
    public LocalDateTime getPublishedAt() { return publishedAt; }
    public boolean isPinned() { return pinned; }
}
