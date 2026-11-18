package com.damoim.spending.service;

import com.damoim.spending.dto.SpendingItemResponse;
import com.damoim.spending.repository.SpendingItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class SpendingQueryService {
    private final SpendingItemRepository repository;

    public SpendingQueryService(SpendingItemRepository repository) {
        this.repository = repository;
    }

    public List<SpendingItemResponse> getAll() {
        return repository.findAllByOrderByUsedAtDesc().stream().map(SpendingItemResponse::from).toList();
    }
}
