package com.damoim.participation.controller;

import com.damoim.global.api.ApiResponse;
import com.damoim.participation.dto.*;
import com.damoim.participation.service.ParticipationService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/participations")
public class ParticipationController {
    private final ParticipationService service;

    public ParticipationController(ParticipationService service) {
        this.service = service;
    }

    @GetMapping("/me")
    public ApiResponse<List<ParticipationResponse>> mine() {
        return ApiResponse.ok(service.mine());
    }

    @PostMapping("/events/{eventId}")
    public ApiResponse<ParticipationResponse> apply(@PathVariable Long eventId, @RequestBody(required = false) ApplyEventRequest request) {
        return ApiResponse.ok(service.apply(eventId, request == null ? null : request.amount()));
    }

    @PostMapping("/events/{eventId}/cancel")
    public ApiResponse<ParticipationResponse> cancel(@PathVariable Long eventId, @RequestBody(required = false) CancelEventRequest request) {
        return ApiResponse.ok(service.cancel(eventId, request == null ? null : request.refundAmount()));
    }
}
