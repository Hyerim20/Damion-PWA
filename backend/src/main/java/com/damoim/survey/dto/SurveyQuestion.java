package com.damoim.survey.dto;
import java.util.List;
public record SurveyQuestion(Integer id, String type, String title, List<String> options) {}
