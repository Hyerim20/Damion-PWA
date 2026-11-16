package com.damoim.automation;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PromotionCampaignRepository extends JpaRepository<PromotionCampaign, Long> {
    PromotionCampaign findTopByCampaignTypeAndTargetIdOrderBySentAtDesc(String campaignType, Long targetId);

    List<PromotionCampaign> findTop100ByOrderBySentAtDesc();

    long countByCampaignTypeAndTargetId(String campaignType, Long targetId);
}
