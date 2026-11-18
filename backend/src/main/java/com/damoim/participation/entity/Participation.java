package com.damoim.participation.entity;

import com.damoim.event.entity.Event;
import com.damoim.user.entity.User;
import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "participations", uniqueConstraints = @UniqueConstraint(name = "uk_participation_user_event", columnNames = {"user_id", "event_id"}))
public class Participation {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "event_id", nullable = false)
    private Event event;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20, columnDefinition = "varchar(20)")
    private ParticipationStatus status;

    @Column(nullable = false)
    private int amount;

    @Column(nullable = false)
    private LocalDateTime appliedAt;

    private LocalDateTime cancelledAt;
    private Integer refundAmount;
    private LocalDateTime promotedAt;
    private LocalDateTime paymentDeadline;

    @Column(nullable = false)
    private boolean reapplyAllowed = false;

    protected Participation() {
    }

    public Participation(User user, Event event, ParticipationStatus status, int amount) {
        this.user = user;
        this.event = event;
        this.status = status;
        this.amount = amount;
        this.appliedAt = LocalDateTime.now();
        if (status == ParticipationStatus.PAYMENT_REQUIRED) this.paymentDeadline = this.appliedAt.plusMinutes(10);
    }

    public void cancel(int refundAmount) {
        this.status = ParticipationStatus.CANCELLED;
        this.cancelledAt = LocalDateTime.now();
        this.refundAmount = refundAmount;
        this.paymentDeadline = null;
        this.reapplyAllowed = false;
    }

    public void allowReapply() {
        if (status != ParticipationStatus.CANCELLED && status != ParticipationStatus.REFUNDED) {
            throw new IllegalStateException("취소되거나 환불된 신청만 재신청을 허용할 수 있습니다.");
        }
        this.reapplyAllowed = true;
    }

    public void reapply(ParticipationStatus nextStatus, int nextAmount) {
        if (!reapplyAllowed || (status != ParticipationStatus.CANCELLED && status != ParticipationStatus.REFUNDED)) {
            throw new IllegalStateException("관리자의 재신청 허용이 필요합니다.");
        }
        this.status = nextStatus;
        this.amount = nextAmount;
        this.appliedAt = LocalDateTime.now();
        this.cancelledAt = null;
        this.refundAmount = null;
        this.promotedAt = null;
        this.paymentDeadline = nextStatus == ParticipationStatus.PAYMENT_REQUIRED ? this.appliedAt.plusMinutes(10) : null;
        this.reapplyAllowed = false;
    }

    public void promote(LocalDateTime now) {
        if (status != ParticipationStatus.WAITING) throw new IllegalStateException("대기 상태만 승급할 수 있습니다.");
        this.promotedAt = now;
        if (amount > 0) {
            this.status = ParticipationStatus.PAYMENT_REQUIRED;
            this.paymentDeadline = now.plusMinutes(10);
        } else {
            this.status = ParticipationStatus.APPLIED;
        }
    }

    public void markPaid() {
        if (status != ParticipationStatus.PAYMENT_REQUIRED) throw new IllegalStateException("결제 대기 상태가 아닙니다.");
        this.status = ParticipationStatus.PAID;
        this.paymentDeadline = null;
    }

    public Long getId() {
        return id;
    }

    public User getUser() {
        return user;
    }

    public Event getEvent() {
        return event;
    }

    public ParticipationStatus getStatus() {
        return status;
    }

    public int getAmount() {
        return amount;
    }

    public LocalDateTime getAppliedAt() {
        return appliedAt;
    }

    public LocalDateTime getCancelledAt() {
        return cancelledAt;
    }

    public Integer getRefundAmount() {
        return refundAmount;
    }

    public LocalDateTime getPromotedAt() {
        return promotedAt;
    }

    public LocalDateTime getPaymentDeadline() {
        return paymentDeadline;
    }

    public boolean isReapplyAllowed() {
        return reapplyAllowed;
    }
}
