package com.damoim.automation;

import java.time.LocalDateTime;

public record OperationsRecommendationResponse(
        String key,
        String type,
        Long targetId,
        String title,
        String severity,
        String reason,
        String metricLabel,
        int rate,
        long currentCount,
        long targetCount,
        LocalDateTime deadline,
        boolean sent,
        LocalDateTime sentAt,
        long recipientCount,
        long baselineCount,
        long increaseCount,
        long sendCount,
        boolean canResend,
        LocalDateTime nextSendAt,
        String targetUrl
) {
}
