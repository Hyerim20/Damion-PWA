package com.damoim.payment;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "payment_orders", uniqueConstraints = @UniqueConstraint(columnNames = "activeKey"))
public class PaymentOrder {
    @Id
    public String id;
    @Column(nullable = false)
    public Long userId;
    @Column(nullable = false)
    public Long eventId;
    @Column(unique = true)
    public String activeKey;
    @Column(nullable = false)
    public int amount;
    @Column(nullable = false)
    public String status;
    @Column(unique = true)
    public String paymentKey;
    public Integer refundAmount;
    public String message;
    public int attempts;
    public LocalDateTime createdAt;
    public LocalDateTime expiresAt;
    public LocalDateTime nextAttemptAt;

    protected PaymentOrder() {
    }

    public PaymentOrder(Long userId, Long eventId, int amount) {
        id = "dm_" + java.util.UUID.randomUUID().toString().replace("-", "");
        this.userId = userId;
        this.eventId = eventId;
        this.amount = amount;
        activeKey = userId + ":" + eventId;
        status = "READY";
        createdAt = LocalDateTime.now();
        expiresAt = createdAt.plusMinutes(10);
        nextAttemptAt = createdAt;
    }

    public void alignExpiry(LocalDateTime deadline) {
        if (deadline != null && deadline.isBefore(expiresAt)) {
            expiresAt = deadline;
            nextAttemptAt = deadline;
        }
    }

    public void expireReservation(String reason) {
        if (status.equals("READY")) {
            status = "EXPIRED";
            activeKey = null;
            message = reason;
        }
    }

    public void releaseForReapply() {
        activeKey = null;
    }
}
