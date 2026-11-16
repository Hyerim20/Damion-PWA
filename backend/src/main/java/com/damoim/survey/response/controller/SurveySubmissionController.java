package com.damoim.survey.response.controller;

import com.damoim.global.api.ApiResponse;
import com.damoim.survey.response.dto.*;
import com.damoim.survey.response.service.SurveySubmissionService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class SurveySubmissionController {
    private final SurveySubmissionService service;

    public SurveySubmissionController(SurveySubmissionService service) {
        this.service = service;
    }

    @PostMapping("/api/surveys/{surveyId}/responses")
    public ApiResponse<SurveySubmissionResponse> submit(@PathVariable Long surveyId, @Valid @RequestBody SurveySubmitRequest request) {
        return ApiResponse.ok(service.submit(surveyId, request));
    }

    @GetMapping("/api/surveys/responses/mine")
    public ApiResponse<List<SurveySubmissionResponse>> mine() {
        return ApiResponse.ok(service.mine());
    }

    @GetMapping("/api/surveys/{surveyId}/results")
    public ApiResponse<PublicSurveyResultsResponse> publicResults(@PathVariable Long surveyId) {
        return ApiResponse.ok(service.publicResults(surveyId));
    }

    @GetMapping("/api/admin/surveys/{surveyId}/results-data")
    public ApiResponse<SurveyResultsResponse> results(@PathVariable Long surveyId) {
        return ApiResponse.ok(service.results(surveyId));
    }
}
