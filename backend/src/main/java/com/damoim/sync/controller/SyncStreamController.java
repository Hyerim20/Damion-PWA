package com.damoim.sync.controller;

import com.damoim.auth.security.CurrentUser;
import com.damoim.sync.service.AdminSyncStreamService;
import com.damoim.sync.service.PublicSyncStreamService;
import com.damoim.user.entity.UserRole;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@RestController
public class SyncStreamController {
    private final PublicSyncStreamService publicStream;
    private final AdminSyncStreamService adminStream;
    private final CurrentUser currentUser;

    public SyncStreamController(PublicSyncStreamService publicStream, AdminSyncStreamService adminStream, CurrentUser currentUser) {
        this.publicStream = publicStream;
        this.adminStream = adminStream;
        this.currentUser = currentUser;
    }

    @GetMapping(path = "/api/sync/public-stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter publicStream() {
        return publicStream.subscribe();
    }

    @GetMapping(path = "/api/admin/sync/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter adminStream() {
        if (currentUser.requireUser().getRole() != UserRole.ADMIN) {
            throw new IllegalStateException("관리자 권한이 필요합니다.");
        }
        return adminStream.subscribe();
    }
}
