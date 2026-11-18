package com.damoim.survey.service;

import com.damoim.calendar.entity.CalendarItemType;
import com.damoim.calendar.service.CalendarCommandService;
import com.damoim.notification.entity.NotificationType;
import com.damoim.notification.service.NotificationService;
import com.damoim.survey.dto.SurveyUpsertRequest;
import com.damoim.survey.entity.Survey;
import com.damoim.survey.repository.SurveyRepository;
import com.damoim.survey.response.repository.SurveySubmissionRepository;
import com.damoim.sync.event.AdminDataChangedEvent;
import com.damoim.sync.event.PublicDataChangedEvent;
import com.damoim.sync.event.SyncDomain;
import com.damoim.user.entity.UserRole;
import com.damoim.user.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.transaction.Transactional;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;

@Service
public class SurveyCommandService {
    private final SurveyRepository repository;
    private final CalendarCommandService calendarCommandService;
    private final ObjectMapper objectMapper;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final SurveySubmissionRepository submissionRepository;
    private final ApplicationEventPublisher eventPublisher;

    public SurveyCommandService(SurveyRepository repository, CalendarCommandService calendarCommandService, ObjectMapper objectMapper,
                                UserRepository userRepository, NotificationService notificationService,
                                SurveySubmissionRepository submissionRepository, ApplicationEventPublisher eventPublisher) {
        this.repository = repository;
        this.calendarCommandService = calendarCommandService;
        this.objectMapper = objectMapper;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
        this.submissionRepository = submissionRepository;
        this.eventPublisher = eventPublisher;
    }

    private String json(SurveyUpsertRequest r) {
        try {
            return objectMapper.writeValueAsString(r.questions() == null ? java.util.List.of() : r.questions());
        } catch (Exception e) {
            throw new IllegalArgumentException("설문 문항을 저장할 수 없습니다.");
        }
    }

    private void validatePeriod(SurveyUpsertRequest r) {
        if (!r.endAt().isAfter(r.startAt())) throw new IllegalArgumentException("설문 마감은 시작 시각보다 늦어야 합니다.");
    }

    @Transactional
    public Survey create(SurveyUpsertRequest r) {
        validatePeriod(r);
        Survey survey = repository.save(new Survey(r.title(), r.subtitle(), r.startAt(), r.endAt(), r.status() == null ? "OPEN" : r.status(), 0, json(r)));
        calendarCommandService.syncSurvey(survey);
        userRepository.findAll().stream().filter(u -> u.getRole() == UserRole.STUDENT).forEach(u ->
                notificationService.create(u, "새 설문이 시작되었습니다.", survey.getTitle(), NotificationType.SURVEY, "/surveys/" + survey.getId()));
        publish("CREATED", survey.getId());
        return survey;
    }

    @Transactional
    public Survey update(Long id, SurveyUpsertRequest r) {
        validatePeriod(r);
        Survey survey = repository.findById(id).orElseThrow(() -> new IllegalArgumentException("설문을 찾을 수 없습니다."));
        survey.update(r.title(), r.subtitle(), r.startAt(), r.endAt(), r.status() == null ? survey.getStatus() : r.status(), json(r));
        calendarCommandService.syncSurvey(survey);
        publish("UPDATED", survey.getId());
        return survey;
    }

    @Transactional
    public void delete(Long id) {
        if (submissionRepository.countBySurveyId(id) > 0) {
            throw new IllegalStateException("응답 이력이 있는 설문은 삭제할 수 없습니다. 상태를 종료로 변경해 주세요.");
        }
        calendarCommandService.removeGenerated(CalendarItemType.SURVEY, id);
        repository.deleteById(id);
        publish("DELETED", id);
    }

    private void publish(String action, Long id) {
        eventPublisher.publishEvent(PublicDataChangedEvent.of(SyncDomain.SURVEY, action, id));
        eventPublisher.publishEvent(PublicDataChangedEvent.of(SyncDomain.CALENDAR, action, id));
        eventPublisher.publishEvent(AdminDataChangedEvent.of(SyncDomain.SURVEY, action, id));
    }
}
