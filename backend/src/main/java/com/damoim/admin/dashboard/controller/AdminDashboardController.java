package com.damoim.admin.dashboard.controller;

import com.damoim.admin.dashboard.dto.DashboardResponse;
import com.damoim.admin.dashboard.service.AdminDashboardService;
import com.damoim.global.api.ApiResponse;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/dashboard")
public class AdminDashboardController {
    private final AdminDashboardService service;
    public AdminDashboardController(AdminDashboardService service){this.service=service;}
    @GetMapping public ApiResponse<DashboardResponse> get(){return ApiResponse.ok(service.get());}
}
