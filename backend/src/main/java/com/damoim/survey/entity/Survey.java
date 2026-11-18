package com.damoim.survey.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "surveys")
public class Survey {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 160)
    private String title;
    @Column(nullable = false, length = 300)
    private String subtitle;
    @Column(nullable = false)
    private LocalDateTime startAt;
    @Column(nullable = false)
    private LocalDateTime endAt;
    @Column(nullable = false, length = 20)
    private String status;
    @Column(nullable = false)
    private int responses;
    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String questionsJson;

    protected Survey() {
    }

    public void update(String title, String subtitle, LocalDateTime startAt, LocalDateTime endAt, String status, String questionsJson) {
        this.title = title;
        this.subtitle = subtitle;
        this.startAt = startAt;
        this.endAt = endAt;
        this.status = status;
        this.questionsJson = questionsJson;
    }

    public Survey(String title, String subtitle, LocalDateTime startAt, LocalDateTime endAt, String status, int responses) {
        this(title, subtitle, startAt, endAt, status, responses, "[]");
    }

    public Survey(String title, String subtitle, LocalDateTime startAt, LocalDateTime endAt, String status, int responses, String questionsJson) {
        this.title = title;
        this.subtitle = subtitle;
        this.startAt = startAt;
        this.endAt = endAt;
        this.status = status;
        this.responses = responses;
        this.questionsJson = questionsJson;
    }

    public void incrementResponses() {
        this.responses++;
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getSubtitle() {
        return subtitle;
    }

    public LocalDateTime getStartAt() {
        return startAt;
    }

    public LocalDateTime getEndAt() {
        return endAt;
    }

    public String getStatus() {
        return status;
    }

    public int getResponses() {
        return responses;
    }

    public String getQuestionsJson() {
        return questionsJson;
    }
}
