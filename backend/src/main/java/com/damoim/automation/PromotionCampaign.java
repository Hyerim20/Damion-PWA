package com.damoim.automation;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "promotion_campaigns", indexes = {
        @Index(name = "idx_promotion_campaign_sent", columnList = "sent_at"),
        @Index(name = "idx_promotion_campaign_target", columnList = "campaign_type,target_id")
})
public class PromotionCampaign {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "campaign_type", nullable = false, length = 20)
    private String campaignType;
    @Column(name = "target_id", nullable = false)
    private Long targetId;
    @Column(name = "baseline_count", nullable = false)
    private long baselineCount;
    @Column(name = "recipient_count", nullable = false)
    private long recipientCount;
    @Column(name = "sent_at", nullable = false)
    private LocalDateTime sentAt;

    protected PromotionCampaign() {
    }

    public PromotionCampaign(String campaignType, Long targetId, long baselineCount, long recipientCount) {
        this.campaignType = campaignType;
        this.targetId = targetId;
        this.baselineCount = baselineCount;
        this.recipientCount = recipientCount;
        this.sentAt = LocalDateTime.now();
    }

    public String getCampaignType() {
        return campaignType;
    }

    public Long getTargetId() {
        return targetId;
    }

    public long getBaselineCount() {
        return baselineCount;
    }

    public long getRecipientCount() {
        return recipientCount;
    }

    public LocalDateTime getSentAt() {
        return sentAt;
    }
}
