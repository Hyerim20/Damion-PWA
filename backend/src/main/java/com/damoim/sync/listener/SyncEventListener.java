package com.damoim.sync.listener;

import com.damoim.sync.event.AdminDataChangedEvent;
import com.damoim.sync.event.PublicDataChangedEvent;
import com.damoim.sync.service.AdminSyncStreamService;
import com.damoim.sync.service.PublicSyncStreamService;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class SyncEventListener {
    private final PublicSyncStreamService publicStream;
    private final AdminSyncStreamService adminStream;

    public SyncEventListener(PublicSyncStreamService publicStream, AdminSyncStreamService adminStream) {
        this.publicStream = publicStream;
        this.adminStream = adminStream;
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT, fallbackExecution = true)
    public void onPublic(PublicDataChangedEvent event) {
        publicStream.publish(event);
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT, fallbackExecution = true)
    public void onAdmin(AdminDataChangedEvent event) {
        adminStream.publish(event);
    }
}
