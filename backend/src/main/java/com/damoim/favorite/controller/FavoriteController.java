package com.damoim.favorite.controller;

import com.damoim.favorite.dto.FavoriteResponse;
import com.damoim.favorite.service.FavoriteService;
import com.damoim.global.api.ApiResponse;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/favorites")
public class FavoriteController {
    private final FavoriteService service;

    public FavoriteController(FavoriteService service) {
        this.service = service;
    }

    @GetMapping
    public ApiResponse<List<FavoriteResponse>> mine() {
        return ApiResponse.ok(service.mine());
    }

    @PostMapping("/{eventId}/toggle")
    public ApiResponse<Map<String, Boolean>> toggle(@PathVariable Long eventId) {
        return ApiResponse.ok(Map.of("favorite", service.toggle(eventId)));
    }
}
