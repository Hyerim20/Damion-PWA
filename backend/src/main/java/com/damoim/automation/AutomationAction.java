package com.damoim.automation;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "automation_actions", uniqueConstraints = @UniqueConstraint(name = "uk_automation_action_key", columnNames = "action_key"), indexes = @Index(name = "idx_automation_created", columnList = "created_at"))
public class AutomationAction {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "action_key", nullable = false, length = 180)
    private String actionKey;
    @Column(nullable = false, length = 40)
    private String type;
    @Column(nullable = false, length = 20)
    private String severity;
    @Column(nullable = false, length = 160)
    private String title;
    @Column(name = "trigger_reason", nullable = false, length = 500)
    private String triggerReason;
    @Column(name = "action_taken", nullable = false, length = 500)
    private String actionTaken;
    @Column(name = "target_url", length = 255)
    private String targetUrl;
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    protected AutomationAction() {
    }

    public AutomationAction(String actionKey, String type, String severity, String title, String triggerReason, String actionTaken, String targetUrl) {
        this.actionKey = actionKey;
        this.type = type;
        this.severity = severity;
        this.title = title;
        this.triggerReason = triggerReason;
        this.actionTaken = actionTaken;
        this.targetUrl = targetUrl;
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public String getType() {
        return type;
    }

    public String getSeverity() {
        return severity;
    }

    public String getTitle() {
        return title;
    }

    public String getTriggerReason() {
        return triggerReason;
    }

    public String getActionTaken() {
        return actionTaken;
    }

    public String getTargetUrl() {
        return targetUrl;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
