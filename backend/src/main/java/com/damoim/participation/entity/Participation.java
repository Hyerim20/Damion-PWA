package com.damoim.participation.entity;

import com.damoim.event.entity.Event;
import com.damoim.user.entity.User;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "participations", uniqueConstraints = @UniqueConstraint(name = "uk_participation_user_event", columnNames = {"user_id", "event_id"}))
public class Participation {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "event_id", nullable = false)
    private Event event;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ParticipationStatus status;

    @Column(nullable = false)
    private int amount;

    @Column(nullable = false)
    private LocalDateTime appliedAt;

    private LocalDateTime cancelledAt;
    private Integer refundAmount;

    protected Participation() {}

    public Participation(User user, Event event, ParticipationStatus status, int amount) {
        this.user = user; this.event = event; this.status = status; this.amount = amount; this.appliedAt = LocalDateTime.now();
    }

    public void cancel(int refundAmount) {
        this.status = ParticipationStatus.CANCELLED;
        this.cancelledAt = LocalDateTime.now();
        this.refundAmount = refundAmount;
    }

    public Long getId() { return id; }
    public User getUser() { return user; }
    public Event getEvent() { return event; }
    public ParticipationStatus getStatus() { return status; }
    public int getAmount() { return amount; }
    public LocalDateTime getAppliedAt() { return appliedAt; }
    public LocalDateTime getCancelledAt() { return cancelledAt; }
    public Integer getRefundAmount() { return refundAmount; }
}
