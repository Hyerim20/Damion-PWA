package com.damoim.feepayer.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "fee_payers")
public class FeePayer {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 30)
    private String studentId;
    @Column(nullable = false, length = 60)
    private String name;
    @Column(nullable = false, length = 30)
    private String phone;
    @Column(nullable = false)
    private boolean paid;
    @Column(nullable = false)
    private boolean verified;
    @Column(nullable = false)
    private LocalDateTime uploadedAt;

    protected FeePayer() {
    }

    public FeePayer(String studentId, String name, String phone, boolean paid, boolean verified) {
        this.studentId = studentId;
        this.name = name;
        this.phone = phone;
        this.paid = paid;
        this.verified = verified;
        this.uploadedAt = LocalDateTime.now();
    }

    public void updateStatus(boolean paid, boolean verified) {
        this.paid = paid;
        this.verified = verified;
    }

    public void updateFromCsv(String name, String phone, boolean paid) {
        this.name = name;
        this.phone = phone;
        this.paid = paid;
        this.verified = true;
        this.uploadedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public String getStudentId() {
        return studentId;
    }

    public String getName() {
        return name;
    }

    public String getPhone() {
        return phone;
    }

    public boolean isPaid() {
        return paid;
    }

    public boolean isVerified() {
        return verified;
    }

    public LocalDateTime getUploadedAt() {
        return uploadedAt;
    }
}
