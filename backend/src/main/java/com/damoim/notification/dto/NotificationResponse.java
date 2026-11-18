package com.damoim.notification.dto;

import com.damoim.notification.entity.Notification;

import java.time.LocalDateTime;

public record NotificationResponse(
        Long id, String title, String body, String type, String to, boolean read, LocalDateTime createdAt
) {
    public static NotificationResponse from(Notification n) {
        return new NotificationResponse(n.getId(), n.getTitle(), n.getBody(), n.getType().name(), n.getTargetUrl(), n.isReadFlag(), n.getCreatedAt());
    }
}
