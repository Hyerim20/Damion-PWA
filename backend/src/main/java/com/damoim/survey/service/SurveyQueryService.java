package com.damoim.survey.service;

import com.damoim.survey.dto.SurveyResponse;
import com.damoim.survey.repository.SurveyRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class SurveyQueryService {
    private final SurveyRepository repository;

    public SurveyQueryService(SurveyRepository repository) {
        this.repository = repository;
    }

    public List<SurveyResponse> getAll() {
        return repository.findAllByOrderByEndAtAsc().stream().map(SurveyResponse::from).toList();
    }

    public SurveyResponse getOne(Long id) {
        return repository.findById(id).map(SurveyResponse::from).orElseThrow();
    }
}
