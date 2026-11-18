package com.damoim.chat.dto;

import com.damoim.chat.entity.ChatConversation;

import java.time.LocalDateTime;
import java.util.List;

public record ChatConversationResponse(Long id, Long userId, String userName, String sourceBotConversationId,
                                       String title, String status, LocalDateTime createdAt, LocalDateTime updatedAt,
                                       List<ChatMessageResponse> messages) {
    public static ChatConversationResponse from(ChatConversation c, List<ChatMessageResponse> messages) {
        return new ChatConversationResponse(c.getId(), c.getUser().getId(), c.getUser().getName(), c.getSourceBotConversationId(), c.getTitle(), c.getStatus().name(), c.getCreatedAt(), c.getUpdatedAt(), messages);
    }
}
