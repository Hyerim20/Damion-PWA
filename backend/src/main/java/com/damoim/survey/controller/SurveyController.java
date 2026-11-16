package com.damoim.survey.controller;

import com.damoim.global.api.ApiResponse;
import com.damoim.survey.dto.SurveyResponse;
import com.damoim.survey.service.SurveyQueryService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/surveys")
public class SurveyController {
    private final SurveyQueryService service;

    public SurveyController(SurveyQueryService service) {
        this.service = service;
    }

    @GetMapping
    public ApiResponse<List<SurveyResponse>> getAll() {
        return ApiResponse.ok(service.getAll());
    }

    @GetMapping("/{id}")
    public ApiResponse<SurveyResponse> getOne(@PathVariable Long id) {
        return ApiResponse.ok(service.getOne(id));
    }
}
