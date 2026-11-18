package com.damoim.chat.controller;

import com.damoim.chat.dto.*;
import com.damoim.chat.service.ChatService;
import com.damoim.global.api.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/chat/conversations")
public class ChatController {
    private final ChatService service;
    private final SimpMessagingTemplate messaging;

    public ChatController(ChatService service, SimpMessagingTemplate messaging) {
        this.service = service;
        this.messaging = messaging;
    }

    @GetMapping
    public ApiResponse<List<ChatConversationResponse>> mine() {
        return ApiResponse.ok(service.mine());
    }

    @PostMapping
    public ApiResponse<ChatConversationResponse> create(@RequestBody CreateChatConversationRequest request) {
        ChatConversationResponse saved = service.createOrReuse(request);
        // 관리자가 상담 목록 화면을 이미 열어 둔 경우에도 새 상담이 즉시 나타나도록 알린다.
        messaging.convertAndSend("/topic/admin/inquiries", Map.of(
                "type", "CONVERSATION_CREATED",
                "conversationId", saved.id(),
                "role", "user",
                "text", saved.userName() + " 학생이 학생회 상담을 요청했습니다."
        ));
        return ApiResponse.ok(saved);
    }

    @GetMapping("/{id}")
    public ApiResponse<ChatConversationResponse> one(@PathVariable Long id) {
        return ApiResponse.ok(service.getMine(id));
    }

    @PostMapping("/{id}/messages")
    public ApiResponse<ChatMessageResponse> send(@PathVariable Long id, @Valid @RequestBody ChatSendRequest request) {
        ChatMessageResponse saved = service.sendAsCurrentUser(new ChatSendRequest(id, request.content(), request.close()));
        // 송신자 WebSocket이 끊겨 REST fallback을 사용하더라도 상대방은 실시간으로 받는다.
        messaging.convertAndSend("/topic/chat/" + id, saved);
        messaging.convertAndSend("/topic/admin/inquiries", saved);
        return ApiResponse.ok(saved);
    }
}
