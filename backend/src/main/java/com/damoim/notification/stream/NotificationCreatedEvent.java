package com.damoim.notification.stream;

import com.damoim.notification.dto.NotificationResponse;

public record NotificationCreatedEvent(Long userId, NotificationResponse notification) {
}
