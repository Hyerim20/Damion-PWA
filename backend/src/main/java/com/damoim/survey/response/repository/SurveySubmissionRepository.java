package com.damoim.survey.response.repository;

import com.damoim.survey.response.entity.SurveySubmission;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SurveySubmissionRepository extends JpaRepository<SurveySubmission, Long> {
    boolean existsBySurveyIdAndUserId(Long surveyId, Long userId);

    long countBySurveyId(Long surveyId);

    List<SurveySubmission> findBySurveyIdOrderBySubmittedAtDesc(Long surveyId);

    List<SurveySubmission> findByUserIdOrderBySubmittedAtDesc(Long userId);
}
