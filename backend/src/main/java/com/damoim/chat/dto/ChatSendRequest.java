package com.damoim.chat.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ChatSendRequest(@NotNull Long conversationId, @NotBlank String content, Boolean close) {
}
