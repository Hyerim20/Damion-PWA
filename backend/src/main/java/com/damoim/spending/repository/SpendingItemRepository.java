package com.damoim.spending.repository;

import com.damoim.spending.entity.SpendingItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SpendingItemRepository extends JpaRepository<SpendingItem, Long> {
    List<SpendingItem> findAllByOrderByUsedAtDesc();
}
