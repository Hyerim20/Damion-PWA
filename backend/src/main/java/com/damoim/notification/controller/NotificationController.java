package com.damoim.notification.controller;

import com.damoim.global.api.ApiResponse;
import com.damoim.notification.dto.NotificationResponse;
import com.damoim.notification.service.NotificationService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

import com.damoim.auth.security.CurrentUser;
import com.damoim.notification.stream.NotificationStreamService;
import org.springframework.http.MediaType;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {
    private final NotificationService service;
    private final NotificationStreamService stream;
    private final CurrentUser currentUser;

    public NotificationController(NotificationService service, NotificationStreamService stream, CurrentUser currentUser) {
        this.service = service;
        this.stream = stream;
        this.currentUser = currentUser;
    }

    @GetMapping(path = "/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter stream() {
        return stream.subscribe(currentUser.requireUserId());
    }

    @GetMapping
    public ApiResponse<List<NotificationResponse>> all() {
        return ApiResponse.ok(service.allMine());
    }

    @GetMapping("/unread-preview")
    public ApiResponse<List<NotificationResponse>> preview() {
        return ApiResponse.ok(service.unreadPreview());
    }

    @GetMapping("/unread-count")
    public ApiResponse<Map<String, Long>> count() {
        return ApiResponse.ok(Map.of("count", service.unreadCount()));
    }

    @PostMapping("/promotion-preview")
    public ApiResponse<NotificationResponse> promotionPreview() {
        return ApiResponse.ok(service.createPromotionPreview());
    }

    @PatchMapping("/{id}/read")
    public ApiResponse<Void> read(@PathVariable Long id) {
        service.markRead(id);
        return ApiResponse.ok(null);
    }

    @PatchMapping("/read-all")
    public ApiResponse<Void> readAll() {
        service.markAllRead();
        return ApiResponse.ok(null);
    }
}
