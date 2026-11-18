package com.damoim.survey.response.entity;

import com.damoim.survey.entity.Survey;
import com.damoim.user.entity.User;
import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "survey_submissions", uniqueConstraints = @UniqueConstraint(name = "uk_survey_submission_user", columnNames = {"survey_id", "user_id"}), indexes = @Index(name = "idx_survey_submission_survey_created", columnList = "survey_id,submitted_at"))
public class SurveySubmission {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "survey_id", nullable = false)
    private Survey survey;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    @Lob
    @Column(name = "answers_json", nullable = false, columnDefinition = "LONGTEXT")
    private String answersJson;
    @Column(name = "submitted_at", nullable = false)
    private LocalDateTime submittedAt;

    protected SurveySubmission() {
    }

    public SurveySubmission(Survey survey, User user, String answersJson) {
        this.survey = survey;
        this.user = user;
        this.answersJson = answersJson;
        this.submittedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public Survey getSurvey() {
        return survey;
    }

    public User getUser() {
        return user;
    }

    public String getAnswersJson() {
        return answersJson;
    }

    public LocalDateTime getSubmittedAt() {
        return submittedAt;
    }
}
