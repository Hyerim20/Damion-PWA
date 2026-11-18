package com.damoim.sync.event;

import java.time.LocalDateTime;

public record PublicDataChangedEvent(
        SyncDomain domain,
        String action,
        Long entityId,
        LocalDateTime occurredAt
) {
    public static PublicDataChangedEvent of(SyncDomain domain, String action, Long entityId) {
        return new PublicDataChangedEvent(domain, action, entityId, LocalDateTime.now());
    }
}
