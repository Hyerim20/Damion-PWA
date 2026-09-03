package com.damoim.event.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "events")
public class Event {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String title;

    @Column(nullable = false, length = 500)
    private String summary;

    @Column(length = 255)
    private String location;

    private LocalDateTime startAt;
    private LocalDateTime endAt;
    private LocalDateTime applyStartAt;
    private LocalDateTime applyEndAt;

    private Integer paidPrice;
    private Integer unpaidPrice;
    private Integer capacity;

    @Column(nullable = false)
    private boolean requireFeePaid;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EventStatus status;

    @Column(length = 40)
    private String badgeLabel;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String imageUrl;

    protected Event() {}

    public Event(String title, String summary, String location, LocalDateTime startAt, LocalDateTime endAt,
                 LocalDateTime applyStartAt, LocalDateTime applyEndAt, Integer paidPrice, Integer unpaidPrice,
                 Integer capacity, boolean requireFeePaid, EventStatus status, String badgeLabel, String imageUrl) {
        this.title = title;
        this.summary = summary;
        this.location = location;
        this.startAt = startAt;
        this.endAt = endAt;
        this.applyStartAt = applyStartAt;
        this.applyEndAt = applyEndAt;
        this.paidPrice = paidPrice;
        this.unpaidPrice = unpaidPrice;
        this.capacity = capacity;
        this.requireFeePaid = requireFeePaid;
        this.status = status;
        this.badgeLabel = badgeLabel;
        this.imageUrl = imageUrl;
    }


    public void update(String title, String summary, String location, LocalDateTime startAt, LocalDateTime endAt,
                       LocalDateTime applyStartAt, LocalDateTime applyEndAt, Integer paidPrice, Integer unpaidPrice,
                       Integer capacity, boolean requireFeePaid, EventStatus status, String badgeLabel, String imageUrl) {
        this.title = title;
        this.summary = summary;
        this.location = location;
        this.startAt = startAt;
        this.endAt = endAt;
        this.applyStartAt = applyStartAt;
        this.applyEndAt = applyEndAt;
        this.paidPrice = paidPrice;
        this.unpaidPrice = unpaidPrice;
        this.capacity = capacity;
        this.requireFeePaid = requireFeePaid;
        this.status = status;
        this.badgeLabel = badgeLabel;
        this.imageUrl = imageUrl;
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getSummary() { return summary; }
    public String getLocation() { return location; }
    public LocalDateTime getStartAt() { return startAt; }
    public LocalDateTime getEndAt() { return endAt; }
    public LocalDateTime getApplyStartAt() { return applyStartAt; }
    public LocalDateTime getApplyEndAt() { return applyEndAt; }
    public Integer getPaidPrice() { return paidPrice; }
    public Integer getUnpaidPrice() { return unpaidPrice; }
    public Integer getCapacity() { return capacity; }
    public boolean isRequireFeePaid() { return requireFeePaid; }
    public EventStatus getStatus() { return status; }
    public String getBadgeLabel() { return badgeLabel; }
    public String getImageUrl() { return imageUrl; }
}
