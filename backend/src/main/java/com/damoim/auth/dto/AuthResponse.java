package com.damoim.auth.dto;

import com.damoim.user.dto.UserResponse;

public record AuthResponse(
        String accessToken,
        String refreshToken,
        long expiresInSeconds,
        UserResponse user
) {
}
