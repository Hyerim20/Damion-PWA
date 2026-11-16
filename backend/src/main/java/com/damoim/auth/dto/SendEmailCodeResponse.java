package com.damoim.auth.dto;

public record SendEmailCodeResponse(String message, Integer expiresInSeconds, String devCode) {
}
