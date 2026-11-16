package com.damoim.spending.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "spending_items")
public class SpendingItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private LocalDateTime usedAt;
    @Column(nullable = false, length = 40)
    private String category;
    @Column(nullable = false, length = 180)
    private String title;
    @Column(nullable = false)
    private int income;
    @Column(nullable = false)
    private int expense;
    @Column(nullable = false)
    private boolean proof;

    protected SpendingItem() {
    }

    public SpendingItem(LocalDateTime usedAt, String category, String title, int income, int expense, boolean proof) {
        this.usedAt = usedAt;
        this.category = category;
        this.title = title;
        this.income = income;
        this.expense = expense;
        this.proof = proof;
    }

    public void update(LocalDateTime usedAt, String category, String title, int income, int expense, boolean proof) {
        this.usedAt = usedAt;
        this.category = category;
        this.title = title;
        this.income = income;
        this.expense = expense;
        this.proof = proof;
    }

    public Long getId() {
        return id;
    }

    public LocalDateTime getUsedAt() {
        return usedAt;
    }

    public String getCategory() {
        return category;
    }

    public String getTitle() {
        return title;
    }

    public int getIncome() {
        return income;
    }

    public int getExpense() {
        return expense;
    }

    public boolean isProof() {
        return proof;
    }
}
