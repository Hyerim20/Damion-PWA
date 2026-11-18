package com.damoim.automation;

import com.damoim.event.entity.Event;
import com.damoim.event.entity.EventStatus;
import com.damoim.event.repository.EventRepository;
import com.damoim.notification.entity.NotificationType;
import com.damoim.notification.service.NotificationService;
import com.damoim.participation.entity.ParticipationStatus;
import com.damoim.participation.repository.ParticipationRepository;
import com.damoim.survey.entity.Survey;
import com.damoim.survey.repository.SurveyRepository;
import com.damoim.survey.response.repository.SurveySubmissionRepository;
import com.damoim.user.entity.SocialType;
import com.damoim.user.entity.User;
import com.damoim.user.entity.UserRole;
import com.damoim.user.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.Duration;
import java.util.*;

@Service
public class OperationsRecommendationService {
    private static final Duration RESEND_COOLDOWN = Duration.ofHours(24);
    private static final List<ParticipationStatus> ACTIVE = List.of(
            ParticipationStatus.APPLIED, ParticipationStatus.PAYMENT_REQUIRED, ParticipationStatus.PAID
    );
    private static final List<ParticipationStatus> PROMOTION_EXCLUDED = List.of(
            ParticipationStatus.APPLIED, ParticipationStatus.PAYMENT_REQUIRED, ParticipationStatus.PAID,
            ParticipationStatus.WAITING
    );
    private final PromotionCampaignRepository campaigns;
    private final EventRepository events;
    private final SurveyRepository surveys;
    private final ParticipationRepository participations;
    private final SurveySubmissionRepository submissions;
    private final UserRepository users;
    private final NotificationService notifications;

    public OperationsRecommendationService(PromotionCampaignRepository campaigns, EventRepository events,
                                           SurveyRepository surveys, ParticipationRepository participations,
                                           SurveySubmissionRepository submissions, UserRepository users,
                                           NotificationService notifications) {
        this.campaigns = campaigns;
        this.events = events;
        this.surveys = surveys;
        this.participations = participations;
        this.submissions = submissions;
        this.users = users;
        this.notifications = notifications;
    }

    @Transactional(readOnly = true)
    public List<OperationsRecommendationResponse> list() {
        LocalDateTime now = LocalDateTime.now();
        Map<String, OperationsRecommendationResponse> result = new LinkedHashMap<>();
        Map<String, PromotionCampaign> sent = new HashMap<>();
        campaigns.findTop100ByOrderBySentAtDesc().forEach(c -> sent.putIfAbsent(key(c.getCampaignType(), c.getTargetId()), c));

        for (Event event : events.findAll()) {
            PromotionCampaign campaign = sent.get(key("EVENT", event.getId()));
            var recommendation = eventRecommendation(event, campaign, now, campaign != null);
            if (recommendation != null) result.put(recommendation.key(), recommendation);
        }
        long eligibleMembers = eligibleMembers().size();
        for (Survey survey : surveys.findAll()) {
            PromotionCampaign campaign = sent.get(key("SURVEY", survey.getId()));
            var recommendation = surveyRecommendation(survey, campaign, now, eligibleMembers, campaign != null);
            if (recommendation != null) result.put(recommendation.key(), recommendation);
        }

        return result.values().stream().sorted(Comparator
                        .comparing(OperationsRecommendationResponse::sent)
                        .thenComparing(r -> "CRITICAL".equals(r.severity()) ? 0 : 1)
                        .thenComparing(OperationsRecommendationResponse::deadline, Comparator.nullsLast(Comparator.naturalOrder())))
                .toList();
    }

    @Transactional
    public OperationsRecommendationResponse send(String rawType, Long targetId) {
        String type = rawType == null ? "" : rawType.toUpperCase(Locale.ROOT);
        if (!type.equals("EVENT") && !type.equals("SURVEY")) throw new IllegalArgumentException("지원하지 않는 홍보 유형입니다.");
        LocalDateTime now = LocalDateTime.now();
        PromotionCampaign previous = campaigns.findTopByCampaignTypeAndTargetIdOrderBySentAtDesc(type, targetId);
        if (previous != null && !AutomationRuleEvaluator.canResend(previous.getSentAt(), now, RESEND_COOLDOWN)) {
            throw new IllegalStateException("같은 대상에는 24시간 후 다시 알림을 보낼 수 있습니다. 다음 발송 가능: " + formatDeadline(previous.getSentAt().plus(RESEND_COOLDOWN)));
        }
        List<User> eligible = eligibleMembers();
        long baseline;
        List<User> recipients;
        String title;
        String body;
        String targetUrl;

        if (type.equals("EVENT")) {
            Event event = events.findById(targetId).orElseThrow(() -> new IllegalArgumentException("이벤트를 찾을 수 없습니다."));
            if (eventRecommendation(event, null, now, false) == null)
                throw new IllegalStateException("현재 홍보가 필요한 이벤트가 아닙니다.");
            baseline = participations.countByEventIdAndStatusIn(targetId, ACTIVE);
            Set<Long> already = new HashSet<>();
            participations.findByEventIdAndStatusIn(targetId, PROMOTION_EXCLUDED)
                    .forEach(p -> already.add(p.getUser().getId()));
            recipients = eligible.stream().filter(u -> !already.contains(u.getId())).toList();
            title = event.getTitle() + " 신청 마감 안내";
            body = "아직 신청하지 않았다면 행사 내용과 신청 기간을 확인해 보세요. 마감: " + formatDeadline(event.getApplyEndAt());
            targetUrl = "/events/" + targetId;
        } else {
            Survey survey = surveys.findById(targetId).orElseThrow(() -> new IllegalArgumentException("설문을 찾을 수 없습니다."));
            if (surveyRecommendation(survey, null, now, eligible.size(), false) == null)
                throw new IllegalStateException("현재 참여 독려가 필요한 설문이 아닙니다.");
            baseline = submissions.countBySurveyId(targetId);
            Set<Long> already = new HashSet<>();
            submissions.findBySurveyIdOrderBySubmittedAtDesc(targetId).forEach(s -> already.add(s.getUser().getId()));
            recipients = eligible.stream().filter(u -> !already.contains(u.getId())).toList();
            title = survey.getTitle() + " 참여 안내";
            body = "아직 참여하지 않았다면 여러분의 의견을 들려주세요. 마감: " + formatDeadline(survey.getEndAt());
            targetUrl = "/surveys/" + targetId;
        }

        PromotionCampaign campaign = campaigns.save(new PromotionCampaign(type, targetId, baseline, recipients.size()));
        recipients.forEach(user -> notifications.create(user, title, body, NotificationType.PROMOTION, targetUrl));
        return type.equals("EVENT")
                ? eventRecommendation(events.findById(targetId).orElseThrow(), campaign, now, true)
                : surveyRecommendation(surveys.findById(targetId).orElseThrow(), campaign, now, eligible.size(), true);
    }

    private OperationsRecommendationResponse eventRecommendation(Event event, PromotionCampaign campaign, LocalDateTime now, boolean includeSent) {
        Integer capacity = event.getCapacity();
        if (capacity == null || capacity <= 0 || event.getApplyStartAt() == null || event.getApplyEndAt() == null)
            return null;
        long current = participations.countByEventIdAndStatusIn(event.getId(), ACTIVE);
        var progress = AutomationRuleEvaluator.progress(event.getApplyStartAt(), event.getApplyEndAt(), now, current, capacity);
        boolean active = event.getStatus() == EventStatus.OPEN && !now.isBefore(event.getApplyStartAt()) && !now.isAfter(event.getApplyEndAt());
        boolean closing = active && AutomationRuleEvaluator.closingSoonNeedsPromotion(event.getApplyEndAt(), now, progress);
        boolean low = active && AutomationRuleEvaluator.needsPromotion(progress);
        if (!includeSent && !closing && !low) return null;
        int rate = percent(progress.fillRate());
        String reason = campaign != null ? "홍보 알림 발송 후 신청 증가를 추적하고 있습니다."
                : closing ? "마감까지 24시간 이내인데 신청률이 " + rate + "%입니다."
                : "신청 기간이 25% 이상 지났지만 신청률이 " + rate + "%입니다.";
        return response("EVENT", event.getId(), event.getTitle(), closing ? "CRITICAL" : "WARN", reason,
                "신청률", rate, current, capacity, event.getApplyEndAt(), campaign, active && (closing || low), now, "/admin/events/" + event.getId());
    }

    private OperationsRecommendationResponse surveyRecommendation(Survey survey, PromotionCampaign campaign, LocalDateTime now, long eligibleMembers, boolean includeSent) {
        if (eligibleMembers <= 0 || survey.getStartAt() == null || survey.getEndAt() == null) return null;
        long current = submissions.countBySurveyId(survey.getId());
        var progress = AutomationRuleEvaluator.progress(survey.getStartAt(), survey.getEndAt(), now, current, (int) Math.min(Integer.MAX_VALUE, eligibleMembers));
        boolean active = !"CLOSED".equalsIgnoreCase(survey.getStatus()) && !now.isBefore(survey.getStartAt()) && !now.isAfter(survey.getEndAt());
        boolean closing = active && AutomationRuleEvaluator.closingSoonNeedsSurveyPromotion(survey.getEndAt(), now, progress);
        boolean low = active && AutomationRuleEvaluator.needsSurveyPromotion(progress);
        if (!includeSent && !closing && !low) return null;
        int rate = percent(progress.fillRate());
        String reason = campaign != null ? "참여 독려 알림 발송 후 응답 증가를 추적하고 있습니다."
                : closing ? "마감까지 24시간 이내인데 응답률이 " + rate + "%입니다."
                : "설문 기간이 25% 이상 지났지만 응답률이 " + rate + "%입니다.";
        return response("SURVEY", survey.getId(), survey.getTitle(), closing ? "CRITICAL" : "WARN", reason,
                "응답률", rate, current, eligibleMembers, survey.getEndAt(), campaign, active && (closing || low), now, "/admin/surveys/" + survey.getId() + "/results");
    }

    private OperationsRecommendationResponse response(String type, Long id, String title, String severity, String reason,
                                                      String metric, int rate, long current, long target, LocalDateTime deadline,
                                                      PromotionCampaign campaign, boolean stillNeedsPromotion, LocalDateTime now, String targetUrl) {
        long baseline = campaign == null ? current : campaign.getBaselineCount();
        LocalDateTime nextSendAt = campaign == null ? null : campaign.getSentAt().plus(RESEND_COOLDOWN);
        boolean canResend = campaign != null && stillNeedsPromotion && AutomationRuleEvaluator.canResend(campaign.getSentAt(), now, RESEND_COOLDOWN);
        return new OperationsRecommendationResponse(key(type, id), type, id, title, severity, reason, metric, rate,
                current, target, deadline, campaign != null, campaign == null ? null : campaign.getSentAt(),
                campaign == null ? 0 : campaign.getRecipientCount(), baseline, Math.max(0, current - baseline),
                campaigns.countByCampaignTypeAndTargetId(type, id), canResend, nextSendAt, targetUrl);
    }

    private List<User> eligibleMembers() {
        return users.findByRole(UserRole.STUDENT).stream().filter(User::isIdentityVerified).filter(user -> {
            String email = user.getEmail() == null ? "" : user.getEmail().toLowerCase(Locale.ROOT);
            return user.getSocialType() != SocialType.NONE || email.endsWith("@seoultech.ac.kr");
        }).toList();
    }

    private static int percent(double value) {
        return (int) Math.min(100, Math.round(value * 100));
    }

    private static String key(String type, Long id) {
        return type + ":" + id;
    }

    private static String formatDeadline(LocalDateTime value) {
        return value == null ? "일정 확인 필요" : String.format("%02d월 %02d일 %02d:%02d", value.getMonthValue(), value.getDayOfMonth(), value.getHour(), value.getMinute());
    }
}
