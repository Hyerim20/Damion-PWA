package com.damoim.automation;
import org.junit.jupiter.api.Test;
import java.time.LocalDateTime;
import static org.junit.jupiter.api.Assertions.*;
class AutomationRuleEvaluatorTest {
 @Test void requestsPromotionWhenHalfPeriodPassedAndFillBelowThirtyPercent(){
  var start=LocalDateTime.of(2026,9,1,0,0);var end=start.plusDays(10);
  var progress=AutomationRuleEvaluator.progress(start,end,start.plusDays(6),20,100);
  assertTrue(AutomationRuleEvaluator.needsPromotion(progress));
 }
 @Test void doesNotRequestPromotionWhenApplicationsAreHealthy(){
  var start=LocalDateTime.of(2026,9,1,0,0);var end=start.plusDays(10);
  var progress=AutomationRuleEvaluator.progress(start,end,start.plusDays(8),45,100);
  assertFalse(AutomationRuleEvaluator.needsPromotion(progress));
 }
 @Test void closingSoonRuleUsesTwentyFourHourWindowAndSeventyPercentFill(){
  var now=LocalDateTime.of(2026,9,9,12,0);var progress=new AutomationRuleEvaluator.ApplicationProgress(.9,.65);
  assertTrue(AutomationRuleEvaluator.closingSoonNeedsPromotion(now.plusHours(23),now,progress));
  assertFalse(AutomationRuleEvaluator.closingSoonNeedsPromotion(now.plusHours(25),now,progress));
 }
}
