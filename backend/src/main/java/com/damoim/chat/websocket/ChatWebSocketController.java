package com.damoim.chat.websocket;

import com.damoim.chat.dto.*;
import com.damoim.chat.service.ChatService;
import jakarta.validation.Valid;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;

import java.security.Principal;

@Controller
public class ChatWebSocketController {
    private final ChatService service;
    private final SimpMessagingTemplate messaging;

    public ChatWebSocketController(ChatService service, SimpMessagingTemplate messaging) {
        this.service = service;
        this.messaging = messaging;
    }

    @MessageMapping("/chat.send")
    public void send(@Valid ChatSendRequest request, Principal principal) {
        if (!(principal instanceof Authentication auth)) throw new IllegalStateException("WebSocket 인증이 필요합니다.");
        Long userId = Long.valueOf(String.valueOf(auth.getPrincipal()));
        boolean admin = auth.getAuthorities().stream().anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
        if (!service.canAccess(request.conversationId(), userId, admin))
            throw new IllegalStateException("상담 접근 권한이 없습니다.");
        ChatMessageResponse saved = admin ? service.sendAsAdmin(userId, request, Boolean.TRUE.equals(request.close())) : service.sendAsUser(userId, request);
        messaging.convertAndSend("/topic/chat/" + request.conversationId(), saved);
        messaging.convertAndSend("/topic/admin/inquiries", saved);
    }
}
