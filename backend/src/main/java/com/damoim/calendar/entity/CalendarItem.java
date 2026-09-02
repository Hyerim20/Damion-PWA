package com.damoim.calendar.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "calendar_items")
public class CalendarItem {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 160)
    private String title;
    @Column(nullable = false)
    private LocalDateTime startsAt;
    private LocalDateTime endsAt;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CalendarItemType type;
    private Long linkedEntityId;

    protected CalendarItem() {}

    public CalendarItem(String title, LocalDateTime startsAt, LocalDateTime endsAt, CalendarItemType type, Long linkedEntityId) {
        this.title = title;
        this.startsAt = startsAt;
        this.endsAt = endsAt;
        this.type = type;
        this.linkedEntityId = linkedEntityId;
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public LocalDateTime getStartsAt() { return startsAt; }
    public LocalDateTime getEndsAt() { return endsAt; }
    public CalendarItemType getType() { return type; }
    public Long getLinkedEntityId() { return linkedEntityId; }
}
