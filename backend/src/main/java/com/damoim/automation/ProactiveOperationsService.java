package com.damoim.automation;

import com.damoim.event.entity.EventStatus;
import com.damoim.event.repository.EventRepository;
import com.damoim.notification.entity.NotificationType;
import com.damoim.notification.service.NotificationService;
import com.damoim.participation.entity.ParticipationStatus;
import com.damoim.participation.repository.ParticipationRepository;
import com.damoim.traffic.TrafficMonitor;
import com.damoim.user.entity.UserRole;
import com.damoim.user.repository.UserRepository;
import com.damoim.survey.repository.SurveyRepository;
import com.damoim.survey.response.repository.SurveySubmissionRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.*;
import java.util.*;

@Service
public class ProactiveOperationsService {
    private static final List<ParticipationStatus> COUNTED = List.of(ParticipationStatus.APPLIED, ParticipationStatus.PAYMENT_REQUIRED, ParticipationStatus.PAID);
    private static final List<ParticipationStatus> ATTENDING = List.of(ParticipationStatus.APPLIED, ParticipationStatus.PAID);
    private final AutomationActionRepository actions;
    private final EventRepository events;
    private final ParticipationRepository participations;
    private final UserRepository users;
    private final NotificationService notifications;
    private final TrafficMonitor traffic;
    private final SurveyRepository surveys;
    private final SurveySubmissionRepository surveySubmissions;
    private volatile String lastTrafficMode = "NORMAL";

    public ProactiveOperationsService(AutomationActionRepository actions, EventRepository events, ParticipationRepository participations, UserRepository users, NotificationService notifications, TrafficMonitor traffic, SurveyRepository surveys, SurveySubmissionRepository surveySubmissions) {
        this.actions = actions;
        this.events = events;
        this.participations = participations;
        this.users = users;
        this.notifications = notifications;
        this.traffic = traffic;
        this.surveys = surveys;
        this.surveySubmissions = surveySubmissions;
    }

    @Transactional
    @Scheduled(initialDelay = 15000, fixedDelay = 60000)
    public void evaluateEvents() {
        LocalDateTime now = LocalDateTime.now();
        for (var event : events.findByStatusIn(List.of(EventStatus.OPEN))) {
            Integer capacity = event.getCapacity();
            if (capacity != null && capacity > 0 && event.getApplyStartAt() != null && event.getApplyEndAt() != null) {
                long applied = participations.countByEventIdAndStatusIn(event.getId(), COUNTED);
                var progress = AutomationRuleEvaluator.progress(event.getApplyStartAt(), event.getApplyEndAt(), now, applied, capacity);
                int elapsed = (int) Math.round(progress.elapsedRate() * 100), fill = (int) Math.round(progress.fillRate() * 100);
                if (AutomationRuleEvaluator.needsPromotion(progress))
                    recordAdminOnce("LOW_APPLICATION:" + event.getId(), "PROMOTION", "WARN", event.getTitle() + " 홍보가 필요합니다.", "신청 기간 " + elapsed + "% 경과 · 신청률 " + fill + "%", "관리자에게 홍보 필요 알림을 발송했습니다.", "/admin/events/" + event.getId());
                if (AutomationRuleEvaluator.closingSoonNeedsPromotion(event.getApplyEndAt(), now, progress))
                    recordAdminOnce("CLOSING_LOW_APPLICATION:" + event.getId(), "PROMOTION", "CRITICAL", event.getTitle() + " 신청 마감이 임박했습니다.", "마감 24시간 이내 · 신청률 " + fill + "%", "마감 전 추가 홍보를 관리자에게 요청했습니다.", "/admin/events/" + event.getId());
            }
        }
        long eligibleMembers = users.findByRole(UserRole.STUDENT).stream().filter(u -> u.isIdentityVerified()).count();
        if (eligibleMembers > 0) for (var survey : surveys.findAll()) {
            if (survey.getStartAt() == null || survey.getEndAt() == null || now.isBefore(survey.getStartAt()) || now.isAfter(survey.getEndAt()) || "CLOSED".equalsIgnoreCase(survey.getStatus()))
                continue;
            long responses = surveySubmissions.countBySurveyId(survey.getId());
            var progress = AutomationRuleEvaluator.progress(survey.getStartAt(), survey.getEndAt(), now, responses, (int) Math.min(Integer.MAX_VALUE, eligibleMembers));
            int elapsed = (int) Math.round(progress.elapsedRate() * 100), rate = (int) Math.round(progress.fillRate() * 100);
            if (AutomationRuleEvaluator.needsSurveyPromotion(progress))
                recordAdminOnce("LOW_SURVEY_RESPONSE:" + survey.getId(), "SURVEY_PROMOTION", "WARN", survey.getTitle() + " 참여 독려가 필요합니다.", "설문 기간 " + elapsed + "% 경과 · 응답률 " + rate + "%", "관리자에게 참여 독려 알림을 발송했습니다.", "/admin");
            if (AutomationRuleEvaluator.closingSoonNeedsSurveyPromotion(survey.getEndAt(), now, progress))
                recordAdminOnce("CLOSING_LOW_SURVEY:" + survey.getId(), "SURVEY_PROMOTION", "CRITICAL", survey.getTitle() + " 설문 마감이 임박했습니다.", "마감 24시간 이내 · 응답률 " + rate + "%", "마감 전 참여 독려를 관리자에게 요청했습니다.", "/admin");
        }
        for (var event : events.findAll()) {
            if (event.getStartAt() == null || event.getStartAt().isBefore(now) || event.getStartAt().isAfter(now.plusHours(24)))
                continue;
            for (var p : participations.findByEventIdAndStatusIn(event.getId(), ATTENDING)) {
                String key = "EVENT_REMINDER:" + p.getId();
                if (recordOnce(key, "EVENT_REMINDER", "INFO", event.getTitle() + " 행사가 하루 안에 시작됩니다.", "행사 시작 24시간 이내", "참가자에게 일정과 장소를 안내했습니다.", "/events/" + event.getId()))
                    notifications.create(p.getUser(), event.getTitle() + " 행사 안내", "행사가 하루 안에 시작됩니다. " + (event.getLocation() == null ? "장소를 확인해 주세요." : "장소: " + event.getLocation()), NotificationType.EVENT, "/events/" + event.getId());
            }
        }
        for (var p : participations.findTop100ByStatusAndPaymentDeadlineBetweenOrderByPaymentDeadlineAsc(ParticipationStatus.PAYMENT_REQUIRED, now, now.plusMinutes(3))) {
            String key = "PAYMENT_DEADLINE:" + p.getId();
            if (recordOnce(key, "PAYMENT_REMINDER", "WARN", p.getEvent().getTitle() + " 결제 기한 임박", "결제 기한 3분 이내", "사용자에게 결제 기한 임박 알림을 발송했습니다.", "/payments/" + p.getEvent().getId()))
                notifications.create(p.getUser(), p.getEvent().getTitle() + " 결제 기한 임박", "자리 확보 시간이 3분 이내로 남았습니다. 기한 안에 결제를 완료해 주세요.", NotificationType.PAYMENT, "/payments/" + p.getEvent().getId());
        }
    }

    @Transactional
    @Scheduled(initialDelay = 5000, fixedDelay = 5000)
    public void observeTraffic() {
        String mode = traffic.mode();
        if (mode.equals(lastTrafficMode)) return;
        String previous = lastTrafficMode;
        lastTrafficMode = mode;
        String severity = mode.equals("CRITICAL") ? "CRITICAL" : mode.equals("BUSY") ? "WARN" : "INFO";
        String action = mode.equals("NORMAL") ? "정상 처리량으로 복귀했습니다." : mode.equals("RECOVERY") ? "처리량을 단계적으로 복원합니다." : mode.equals("CRITICAL") ? "신규 신청 입장을 잠시 중단했습니다." : "신청 입장 속도를 자동으로 낮췄습니다.";
        recordAdminOnce("TRAFFIC:" + System.currentTimeMillis(), "TRAFFIC", severity, "트래픽 모드 " + previous + " → " + mode, "요청량·응답 시간·오류율 기준으로 상태가 변경됐습니다.", action, "/admin/operations");
    }

    private void recordAdminOnce(String key, String type, String severity, String title, String reason, String action, String target) {
        if (!recordOnce(key, type, severity, title, reason, action, target)) return;
        for (var admin : users.findByRole(UserRole.ADMIN))
            notifications.create(admin, title, reason + " · " + action, NotificationType.SYSTEM, target);
    }

    private boolean recordOnce(String key, String type, String severity, String title, String reason, String action, String target) {
        if (actions.existsByActionKey(key)) return false;
        actions.save(new AutomationAction(key, type, severity, title, reason, action, target));
        return true;
    }

    @Transactional(readOnly = true)
    public List<AutomationActionResponse> recent() {
        return actions.findTop20ByOrderByCreatedAtDesc().stream().map(AutomationActionResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public long attentionCount() {
        return actions.countBySeverityIn(List.of("WARN", "CRITICAL"));
    }
}
