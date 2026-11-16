package com.damoim.notice.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "notices")
public class Notice {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 160)
    private String title;
    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;
    @Column(nullable = false)
    private LocalDateTime publishedAt;
    @Column(nullable = false)
    private boolean pinned;
    @Column(length = 30)
    private String category;
    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String imageUrl;

    protected Notice() {
    }

    public Notice(String title, String content, LocalDateTime publishedAt, boolean pinned) {
        this.title = title;
        this.content = content;
        this.publishedAt = publishedAt;
        this.pinned = pinned;
        this.category = "공지";
    }

    public Notice(String title, String content, LocalDateTime publishedAt, boolean pinned, String category, String imageUrl) {
        this.title = title;
        this.content = content;
        this.publishedAt = publishedAt;
        this.pinned = pinned;
        this.category = category;
        this.imageUrl = imageUrl;
    }

    public void update(String title, String content, boolean pinned, String category, String imageUrl) {
        this.title = title;
        this.content = content;
        this.pinned = pinned;
        this.category = category;
        this.imageUrl = imageUrl;
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getContent() {
        return content;
    }

    public LocalDateTime getPublishedAt() {
        return publishedAt;
    }

    public boolean isPinned() {
        return pinned;
    }

    public String getCategory() {
        return category == null ? "공지" : category;
    }

    public String getImageUrl() {
        return imageUrl;
    }
}
