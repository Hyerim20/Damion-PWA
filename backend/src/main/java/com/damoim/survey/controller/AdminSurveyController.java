package com.damoim.survey.controller;

import com.damoim.global.api.ApiResponse;
import com.damoim.survey.dto.SurveyResponse;
import com.damoim.survey.dto.SurveyUpsertRequest;
import com.damoim.survey.service.SurveyCommandService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/surveys")
public class AdminSurveyController {
    private final SurveyCommandService service;

    public AdminSurveyController(SurveyCommandService service) {
        this.service = service;
    }

    @PostMapping
    public ApiResponse<SurveyResponse> create(@Valid @RequestBody SurveyUpsertRequest r) {
        return ApiResponse.ok(SurveyResponse.from(service.create(r)));
    }

    @PutMapping("/{id}")
    public ApiResponse<SurveyResponse> update(@PathVariable Long id, @Valid @RequestBody SurveyUpsertRequest r) {
        return ApiResponse.ok(SurveyResponse.from(service.update(id, r)));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ApiResponse.ok(null);
    }
}
