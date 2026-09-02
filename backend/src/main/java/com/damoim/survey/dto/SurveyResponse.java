package com.damoim.survey.dto;
import com.damoim.survey.entity.Survey;
import java.time.LocalDateTime;
public record SurveyResponse(Long id,String title,String subtitle,LocalDateTime startAt,LocalDateTime endAt,String status,int responses){
    public static SurveyResponse from(Survey s){return new SurveyResponse(s.getId(),s.getTitle(),s.getSubtitle(),s.getStartAt(),s.getEndAt(),s.getStatus(),s.getResponses());}
}
