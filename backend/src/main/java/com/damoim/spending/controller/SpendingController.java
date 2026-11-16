package com.damoim.spending.controller;

import com.damoim.global.api.ApiResponse;
import com.damoim.spending.dto.SpendingItemResponse;
import com.damoim.spending.service.SpendingQueryService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/spending")
public class SpendingController {
    private final SpendingQueryService service;

    public SpendingController(SpendingQueryService service) {
        this.service = service;
    }

    @GetMapping
    public ApiResponse<List<SpendingItemResponse>> getAll() {
        return ApiResponse.ok(service.getAll());
    }
}
