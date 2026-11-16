package com.damoim.automation;

import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;

class AutomationRuleEvaluatorTest {
    @Test
    void requestsPromotionWhenQuarterPeriodPassedAndFillBelowThirtyPercent() {
        var start = LocalDateTime.of(2026, 9, 1, 0, 0);
        var end = start.plusDays(10);
        var progress = AutomationRuleEvaluator.progress(start, end, start.plusDays(6), 20, 100);
        assertTrue(AutomationRuleEvaluator.needsPromotion(progress));
        assertTrue(AutomationRuleEvaluator.needsPromotion(new AutomationRuleEvaluator.ApplicationProgress(.25, .1)));
        assertFalse(AutomationRuleEvaluator.needsPromotion(new AutomationRuleEvaluator.ApplicationProgress(.24, .1)));
    }

    @Test
    void doesNotRequestPromotionWhenApplicationsAreHealthy() {
        var start = LocalDateTime.of(2026, 9, 1, 0, 0);
        var end = start.plusDays(10);
        var progress = AutomationRuleEvaluator.progress(start, end, start.plusDays(8), 45, 100);
        assertFalse(AutomationRuleEvaluator.needsPromotion(progress));
    }

    @Test
    void closingSoonRuleUsesTwentyFourHourWindowAndSeventyPercentFill() {
        var now = LocalDateTime.of(2026, 9, 9, 12, 0);
        var progress = new AutomationRuleEvaluator.ApplicationProgress(.9, .65);
        assertTrue(AutomationRuleEvaluator.closingSoonNeedsPromotion(now.plusHours(23), now, progress));
        assertFalse(AutomationRuleEvaluator.closingSoonNeedsPromotion(now.plusHours(25), now, progress));
    }

    @Test
    void surveyPromotionUsesResponseRateAndStricterClosingThreshold() {
        var now = LocalDateTime.of(2026, 9, 9, 12, 0);
        assertTrue(AutomationRuleEvaluator.needsSurveyPromotion(new AutomationRuleEvaluator.ApplicationProgress(.6, .2)));
        assertFalse(AutomationRuleEvaluator.needsSurveyPromotion(new AutomationRuleEvaluator.ApplicationProgress(.24, .2)));
        assertTrue(AutomationRuleEvaluator.closingSoonNeedsSurveyPromotion(now.plusHours(20), now, new AutomationRuleEvaluator.ApplicationProgress(.9, .55)));
        assertFalse(AutomationRuleEvaluator.closingSoonNeedsSurveyPromotion(now.plusHours(20), now, new AutomationRuleEvaluator.ApplicationProgress(.9, .65)));
    }

    @Test
    void promotionCanBeSentAgainAfterCooldown() {
        var sent = LocalDateTime.of(2026, 9, 9, 12, 0);
        assertFalse(AutomationRuleEvaluator.canResend(sent, sent.plusHours(23), java.time.Duration.ofHours(24)));
        assertTrue(AutomationRuleEvaluator.canResend(sent, sent.plusHours(24), java.time.Duration.ofHours(24)));
    }
}
