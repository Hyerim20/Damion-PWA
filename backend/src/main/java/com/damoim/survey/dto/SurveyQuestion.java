package com.damoim.survey.dto;

import jakarta.validation.constraints.Size;

import java.util.List;

public record SurveyQuestion(Integer id, String type, String title, List<String> options,
                             @Size(max = 8) List<@Size(max = 400000, message = "설문 선택지 이미지는 400KB 이하로 최적화해 주세요.") String> optionImages) {
}
