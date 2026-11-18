package com.damoim.event.controller;

import com.damoim.event.dto.EventSummaryResponse;
import com.damoim.event.dto.EventUpsertRequest;
import com.damoim.event.service.EventCommandService;
import com.damoim.event.service.EventQueryService;

import java.util.List;

import com.damoim.global.api.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/events")
public class AdminEventController {
    private final EventCommandService service;
    private final EventQueryService queryService;

    public AdminEventController(EventCommandService service, EventQueryService queryService) {
        this.service = service;
        this.queryService = queryService;
    }

    @GetMapping
    public ApiResponse<List<EventSummaryResponse>> all() {
        return ApiResponse.ok(queryService.getAllEvents());
    }

    @PostMapping
    public ApiResponse<EventSummaryResponse> create(@Valid @RequestBody EventUpsertRequest request) {
        return ApiResponse.ok(EventSummaryResponse.from(service.create(request), 0));
    }

    @PutMapping("/{id}")
    public ApiResponse<EventSummaryResponse> update(@PathVariable Long id, @Valid @RequestBody EventUpsertRequest request) {
        return ApiResponse.ok(EventSummaryResponse.from(service.update(id, request), 0));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ApiResponse.ok(null);
    }
}
