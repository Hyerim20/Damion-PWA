package com.damoim.admin.dashboard.controller;

import com.damoim.admin.dashboard.dto.DashboardResponse;
import com.damoim.admin.dashboard.service.AdminDashboardService;
import com.damoim.global.api.ApiResponse;
import com.damoim.automation.OperationsRecommendationResponse;
import com.damoim.automation.OperationsRecommendationService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/dashboard")
public class AdminDashboardController {
    private final AdminDashboardService service;
    private final OperationsRecommendationService recommendations;

    public AdminDashboardController(AdminDashboardService service, OperationsRecommendationService recommendations) {
        this.service = service;
        this.recommendations = recommendations;
    }

    @GetMapping
    public ApiResponse<DashboardResponse> get() {
        return ApiResponse.ok(service.get());
    }

    @PostMapping("/recommendations/{type}/{targetId}/notify")
    public ApiResponse<OperationsRecommendationResponse> notify(@PathVariable String type, @PathVariable Long targetId) {
        return ApiResponse.ok(recommendations.send(type, targetId));
    }
}
