package com.damoim.chatbot.dto;

public record ChatbotResponse(String text, boolean resolved, String source) {
}
