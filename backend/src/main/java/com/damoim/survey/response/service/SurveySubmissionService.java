package com.damoim.survey.response.service;

import com.damoim.auth.security.CurrentUser;
import com.damoim.survey.entity.Survey;
import com.damoim.survey.repository.SurveyRepository;
import com.damoim.survey.response.dto.*;
import com.damoim.survey.response.entity.SurveySubmission;
import com.damoim.survey.response.repository.SurveySubmissionRepository;
import com.damoim.sync.event.AdminDataChangedEvent;
import com.damoim.sync.event.PublicDataChangedEvent;
import com.damoim.sync.event.SyncDomain;
import com.damoim.user.entity.User;
import com.damoim.user.entity.UserRole;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class SurveySubmissionService {
    private final SurveySubmissionRepository submissions;
    private final SurveyRepository surveys;
    private final CurrentUser currentUser;
    private final ObjectMapper mapper;
    private final ApplicationEventPublisher eventPublisher;

    public SurveySubmissionService(SurveySubmissionRepository submissions, SurveyRepository surveys, CurrentUser currentUser,
                                   ObjectMapper mapper, ApplicationEventPublisher eventPublisher) {
        this.submissions = submissions;
        this.surveys = surveys;
        this.currentUser = currentUser;
        this.mapper = mapper;
        this.eventPublisher = eventPublisher;
    }

    @Transactional
    public SurveySubmissionResponse submit(Long surveyId, SurveySubmitRequest request) {
        User user = currentUser.requireUser();
        Survey survey = surveys.findById(surveyId).orElseThrow(() -> new IllegalArgumentException("설문을 찾을 수 없습니다."));
        LocalDateTime now = LocalDateTime.now();
        if (!"OPEN".equalsIgnoreCase(survey.getStatus())) throw new IllegalStateException("진행 중인 설문이 아닙니다.");
        if (now.isBefore(survey.getStartAt()) || now.isAfter(survey.getEndAt()))
            throw new IllegalStateException("설문 참여 기간이 아닙니다.");
        if (submissions.existsBySurveyIdAndUserId(surveyId, user.getId()))
            throw new IllegalStateException("이미 참여한 설문입니다.");
        try {
            SurveySubmission saved = submissions.save(new SurveySubmission(survey, user, mapper.writeValueAsString(request.answers())));
            survey.incrementResponses();
            eventPublisher.publishEvent(PublicDataChangedEvent.of(SyncDomain.SURVEY, "RESPONSE_ADDED", surveyId));
            eventPublisher.publishEvent(AdminDataChangedEvent.of(SyncDomain.SURVEY, "RESPONSE_ADDED", surveyId));
            return SurveySubmissionResponse.from(saved);
        } catch (Exception e) {
            if (e instanceof RuntimeException r) throw r;
            throw new IllegalArgumentException("설문 응답을 저장할 수 없습니다.");
        }
    }

    @Transactional(readOnly = true)
    public List<SurveySubmissionResponse> mine() {
        return submissions.findByUserIdOrderBySubmittedAtDesc(currentUser.requireUserId()).stream().map(SurveySubmissionResponse::from).toList();
    }

    private Map<String, Map<String, Long>> aggregate(List<SurveySubmissionResponse> list) {
        Map<String, Map<String, Long>> counts = new LinkedHashMap<>();
        for (var submission : list)
            for (var answer : submission.answers().entrySet())
                counts.computeIfAbsent(answer.getKey(), k -> new LinkedHashMap<>()).merge(answer.getValue(), 1L, Long::sum);
        return counts;
    }

    @Transactional(readOnly = true)
    public PublicSurveyResultsResponse publicResults(Long surveyId) {
        Survey survey = surveys.findById(surveyId).orElseThrow(() -> new IllegalArgumentException("설문을 찾을 수 없습니다."));
        boolean manuallyClosed = !"OPEN".equalsIgnoreCase(survey.getStatus()) && !"SCHEDULED".equalsIgnoreCase(survey.getStatus());
        if (!manuallyClosed && !LocalDateTime.now().isAfter(survey.getEndAt()))
            throw new IllegalStateException("설문 마감 후 결과를 확인할 수 있습니다.");
        List<SurveySubmissionResponse> list = submissions.findBySurveyIdOrderBySubmittedAtDesc(surveyId).stream().map(SurveySubmissionResponse::from).toList();
        return new PublicSurveyResultsResponse(surveyId, list.size(), aggregate(list));
    }

    @Transactional(readOnly = true)
    public SurveyResultsResponse results(Long surveyId) {
        if (currentUser.requireUser().getRole() != UserRole.ADMIN) throw new IllegalStateException("관리자 권한이 필요합니다.");
        List<SurveySubmissionResponse> list = submissions.findBySurveyIdOrderBySubmittedAtDesc(surveyId).stream().map(SurveySubmissionResponse::from).toList();
        return new SurveyResultsResponse(surveyId, list.size(), aggregate(list), list);
    }
}
