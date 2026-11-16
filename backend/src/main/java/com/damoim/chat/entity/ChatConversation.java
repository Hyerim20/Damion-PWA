package com.damoim.chat.entity;

import com.damoim.user.entity.User;
import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "chat_conversations", indexes = {
        @Index(name = "idx_chat_conversation_user_updated", columnList = "user_id,updated_at"),
        @Index(name = "idx_chat_conversation_status_updated", columnList = "status,updated_at")
})
public class ChatConversation {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    @Column(name = "source_bot_conversation_id", length = 80)
    private String sourceBotConversationId;
    @Column(nullable = false, length = 120)
    private String title;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ChatConversationStatus status;
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    protected ChatConversation() {
    }

    public ChatConversation(User user, String sourceBotConversationId, String title) {
        this.user = user;
        this.sourceBotConversationId = sourceBotConversationId;
        this.title = title;
        this.status = ChatConversationStatus.IN_PROGRESS;
        this.createdAt = LocalDateTime.now();
        this.updatedAt = createdAt;
    }

    public void markWaiting() {
        this.status = ChatConversationStatus.WAITING;
        this.updatedAt = LocalDateTime.now();
    }

    public void markInProgress() {
        this.status = ChatConversationStatus.IN_PROGRESS;
        this.updatedAt = LocalDateTime.now();
    }

    public void close() {
        this.status = ChatConversationStatus.CLOSED;
        this.updatedAt = LocalDateTime.now();
    }

    public void touch() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public User getUser() {
        return user;
    }

    public String getSourceBotConversationId() {
        return sourceBotConversationId;
    }

    public String getTitle() {
        return title;
    }

    public ChatConversationStatus getStatus() {
        return status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}
