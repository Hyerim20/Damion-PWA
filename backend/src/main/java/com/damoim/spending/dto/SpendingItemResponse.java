package com.damoim.spending.dto;

import com.damoim.spending.entity.SpendingItem;

import java.time.LocalDateTime;

public record SpendingItemResponse(Long id, LocalDateTime date, String category, String title, int income, int expense,
                                   boolean proof) {
    public static SpendingItemResponse from(SpendingItem i) {
        return new SpendingItemResponse(i.getId(), i.getUsedAt(), i.getCategory(), i.getTitle(), i.getIncome(), i.getExpense(), i.isProof());
    }
}
