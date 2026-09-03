package com.damoim.event.controller;

import com.damoim.event.dto.EventSummaryResponse;
import com.damoim.event.service.EventQueryService;
import com.damoim.global.api.ApiResponse;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/events")
public class EventController {
    private final EventQueryService eventQueryService;

    public EventController(EventQueryService eventQueryService) {
        this.eventQueryService = eventQueryService;
    }

    @GetMapping
    public ApiResponse<List<EventSummaryResponse>> getEvents() {
        return ApiResponse.ok(eventQueryService.getOpenEvents());
    }

    @GetMapping("/{id}")
    public ApiResponse<EventSummaryResponse> getEvent(@PathVariable Long id) {
        return ApiResponse.ok(eventQueryService.getEvent(id));
    }
}
