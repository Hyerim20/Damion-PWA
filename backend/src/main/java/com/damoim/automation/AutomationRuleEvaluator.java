package com.damoim.automation;

import java.time.*;

public final class AutomationRuleEvaluator {
    private AutomationRuleEvaluator() {
    }

    public record ApplicationProgress(double elapsedRate, double fillRate) {
    }

    public static ApplicationProgress progress(LocalDateTime start, LocalDateTime end, LocalDateTime now, long applied, int capacity) {
        if (start == null || end == null || !end.isAfter(start) || capacity <= 0)
            return new ApplicationProgress(0, Math.max(0, (double) applied / Math.max(capacity, 1)));
        double elapsed = (double) Duration.between(start, now).toMillis() / Duration.between(start, end).toMillis();
        return new ApplicationProgress(Math.max(0, Math.min(1, elapsed)), Math.max(0, (double) applied / capacity));
    }

    public static boolean needsPromotion(ApplicationProgress p) {
        return p.elapsedRate() >= .25 && p.fillRate() < .3;
    }

    public static boolean closingSoonNeedsPromotion(LocalDateTime end, LocalDateTime now, ApplicationProgress p) {
        return end != null && !end.isBefore(now) && !end.isAfter(now.plusHours(24)) && p.fillRate() < .7;
    }

    public static boolean needsSurveyPromotion(ApplicationProgress p) {
        return p.elapsedRate() >= .25 && p.fillRate() < .3;
    }

    public static boolean closingSoonNeedsSurveyPromotion(LocalDateTime end, LocalDateTime now, ApplicationProgress p) {
        return end != null && !end.isBefore(now) && !end.isAfter(now.plusHours(24)) && p.fillRate() < .6;
    }

    public static boolean canResend(LocalDateTime lastSentAt, LocalDateTime now, Duration cooldown) {
        return lastSentAt == null || !now.isBefore(lastSentAt.plus(cooldown));
    }
}
