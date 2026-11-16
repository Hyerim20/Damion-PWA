package com.damoim.survey.repository;

import com.damoim.survey.entity.Survey;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SurveyRepository extends JpaRepository<Survey, Long> {
    List<Survey> findAllByOrderByEndAtAsc();
}
