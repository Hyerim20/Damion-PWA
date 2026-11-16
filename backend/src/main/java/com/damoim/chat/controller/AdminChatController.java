package com.damoim.chat.controller;

import com.damoim.auth.security.CurrentUser;
import com.damoim.chat.dto.*;
import com.damoim.chat.service.ChatService;
import com.damoim.global.api.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/chat/conversations")
public class AdminChatController {
    private final ChatService service;
    private final CurrentUser currentUser;
    private final SimpMessagingTemplate messaging;

    public AdminChatController(ChatService service, CurrentUser currentUser, SimpMessagingTemplate messaging) {
        this.service = service;
        this.currentUser = currentUser;
        this.messaging = messaging;
    }

    @GetMapping
    public ApiResponse<List<ChatConversationResponse>> all() {
        return ApiResponse.ok(service.adminAll());
    }

    @GetMapping("/{id}")
    public ApiResponse<ChatConversationResponse> one(@PathVariable Long id) {
        return ApiResponse.ok(service.getAdmin(id));
    }

    @PostMapping("/{id}/messages")
    public ApiResponse<ChatMessageResponse> send(@PathVariable Long id, @Valid @RequestBody ChatSendRequest request, @RequestParam(defaultValue = "false") boolean close) {
        ChatMessageResponse saved = service.sendAsAdmin(currentUser.requireUserId(), new ChatSendRequest(id, request.content(), request.close()), close);
        // 관리자 WebSocket이 일시적으로 끊겨 REST fallback을 사용해도 학생 화면은 즉시 갱신된다.
        messaging.convertAndSend("/topic/chat/" + id, saved);
        messaging.convertAndSend("/topic/admin/inquiries", saved);
        return ApiResponse.ok(saved);
    }

    @PatchMapping("/{id}/close")
    public ApiResponse<Void> close(@PathVariable Long id) {
        service.closeAdmin(id);
        return ApiResponse.ok(null);
    }
}
