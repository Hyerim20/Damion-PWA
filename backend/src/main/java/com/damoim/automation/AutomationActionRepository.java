package com.damoim.automation;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AutomationActionRepository extends JpaRepository<AutomationAction, Long> {
    boolean existsByActionKey(String actionKey);

    List<AutomationAction> findTop20ByOrderByCreatedAtDesc();

    long countBySeverityIn(List<String> severities);
}
