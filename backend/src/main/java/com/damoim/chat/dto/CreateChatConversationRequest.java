package com.damoim.chat.dto;

public record CreateChatConversationRequest(String sourceBotConversationId, String initialMessage) {
}
