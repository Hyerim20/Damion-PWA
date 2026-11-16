package com.damoim.spending.controller;

import com.damoim.global.api.ApiResponse;
import com.damoim.spending.dto.SpendingItemResponse;
import com.damoim.spending.dto.SpendingUpsertRequest;
import com.damoim.spending.service.SpendingCommandService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/spending")
public class AdminSpendingController {
    private final SpendingCommandService service;

    public AdminSpendingController(SpendingCommandService service) {
        this.service = service;
    }

    @PostMapping
    public ApiResponse<SpendingItemResponse> create(@Valid @RequestBody SpendingUpsertRequest r) {
        return ApiResponse.ok(SpendingItemResponse.from(service.create(r)));
    }

    @PutMapping("/{id}")
    public ApiResponse<SpendingItemResponse> update(@PathVariable Long id, @Valid @RequestBody SpendingUpsertRequest r) {
        return ApiResponse.ok(SpendingItemResponse.from(service.update(id, r)));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ApiResponse.ok(null);
    }
}
