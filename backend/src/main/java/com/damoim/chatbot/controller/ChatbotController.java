package com.damoim.chatbot.controller;

import com.damoim.chatbot.dto.ChatbotRequest;
import com.damoim.chatbot.dto.ChatbotResponse;
import com.damoim.chatbot.service.ChatbotService;
import com.damoim.global.api.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/chatbot")
public class ChatbotController {
    private final ChatbotService service;

    public ChatbotController(ChatbotService service) {
        this.service = service;
    }

    @PostMapping("/messages")
    public ApiResponse<ChatbotResponse> answer(@Valid @RequestBody ChatbotRequest request) {
        return ApiResponse.ok(service.answer(request.message(), request.history()));
    }
}
