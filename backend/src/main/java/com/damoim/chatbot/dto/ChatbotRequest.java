package com.damoim.chatbot.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ChatbotRequest(@NotBlank @Size(max = 500) String message) {}
