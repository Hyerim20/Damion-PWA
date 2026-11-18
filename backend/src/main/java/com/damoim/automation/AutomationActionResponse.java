package com.damoim.automation;

import java.time.LocalDateTime;

public record AutomationActionResponse(Long id, String type, String severity, String title, String triggerReason,
                                       String actionTaken, String targetUrl, LocalDateTime createdAt) {
    public static AutomationActionResponse from(AutomationAction action) {
        return new AutomationActionResponse(action.getId(), action.getType(), action.getSeverity(), action.getTitle(), action.getTriggerReason(), action.getActionTaken(), action.getTargetUrl(), action.getCreatedAt());
    }
}
