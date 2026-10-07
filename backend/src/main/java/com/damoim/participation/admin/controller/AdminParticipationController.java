package com.damoim.participation.admin.controller;

import com.damoim.global.api.ApiResponse;
import com.damoim.participation.admin.dto.AdminParticipationResponse;
import com.damoim.participation.admin.service.AdminParticipationService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/participations")
public class AdminParticipationController {
    private final AdminParticipationService service;

    public AdminParticipationController(AdminParticipationService service) {
        this.service = service;
    }

    @GetMapping
    public ApiResponse<List<AdminParticipationResponse>> all(@RequestParam(required = false) Long eventId) {
        return ApiResponse.ok(service.all(eventId));
    }

    @GetMapping("/cancellations")
    public ApiResponse<List<AdminParticipationResponse>> cancellations() {
        return ApiResponse.ok(service.cancellations());
    }

    @PostMapping("/{participationId}/allow-reapply")
    public ApiResponse<AdminParticipationResponse> allowReapply(@PathVariable Long participationId) {
        return ApiResponse.ok(service.allowReapply(participationId));
    }
}
