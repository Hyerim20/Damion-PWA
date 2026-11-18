package com.damoim.sync.event;

import java.time.LocalDateTime;

public record AdminDataChangedEvent(
        SyncDomain domain,
        String action,
        Long entityId,
        LocalDateTime occurredAt
) {
    public static AdminDataChangedEvent of(SyncDomain domain, String action, Long entityId) {
        return new AdminDataChangedEvent(domain, action, entityId, LocalDateTime.now());
    }
}
