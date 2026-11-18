package com.damoim.automation;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/**
 * Removes the legacy one-campaign-per-target constraint while keeping every existing campaign.
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
public class PromotionCampaignSchemaMigration implements ApplicationRunner {
    private final JdbcTemplate jdbc;

    public PromotionCampaignSchemaMigration(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public void run(ApplicationArguments args) {
        Integer count = jdbc.queryForObject("""
                select count(*) from information_schema.statistics
                where table_schema=database() and table_name='promotion_campaigns'
                  and index_name='uk_promotion_campaign_target'
                """, Integer.class);
        if (count != null && count > 0)
            jdbc.execute("alter table promotion_campaigns drop index uk_promotion_campaign_target");
    }
}
