package com.damoim.automation;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface PromotionCampaignRepository extends JpaRepository<PromotionCampaign, Long> {
    Optional<PromotionCampaign> findByCampaignTypeAndTargetId(String campaignType, Long targetId);
    List<PromotionCampaign> findTop20ByOrderBySentAtDesc();
}
