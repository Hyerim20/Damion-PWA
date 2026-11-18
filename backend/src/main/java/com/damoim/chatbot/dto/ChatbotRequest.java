package com.damoim.chatbot.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;

// history: 최근 대화 몇 줄("사용자: ..."/"챗봇: ..."). "그건 얼마야?" 같은 이어지는 질문을 이해하는 데 쓴다.
public record ChatbotRequest(@NotBlank @Size(max = 500) String message,
                             @Size(max = 8) List<@Size(max = 600) String> history) {
}
