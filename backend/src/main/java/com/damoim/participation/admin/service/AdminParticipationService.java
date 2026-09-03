package com.damoim.participation.admin.service;

import com.damoim.participation.admin.dto.AdminParticipationResponse;
import com.damoim.participation.entity.ParticipationStatus;
import com.damoim.participation.repository.ParticipationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class AdminParticipationService {
    private final ParticipationRepository repository;

    public AdminParticipationService(ParticipationRepository repository) {
        this.repository = repository;
    }

    public List<AdminParticipationResponse> all(Long eventId) {
        return repository.findAll().stream()
            .filter(p -> eventId == null || p.getEvent().getId().equals(eventId))
            .sorted(Comparator.comparing(com.damoim.participation.entity.Participation::getAppliedAt).reversed())
            .map(AdminParticipationResponse::from)
            .toList();
    }

    public List<AdminParticipationResponse> cancellations() {
        return repository.findAll().stream()
            .filter(p -> p.getStatus() == ParticipationStatus.CANCELLED || p.getStatus() == ParticipationStatus.REFUNDED)
            .sorted(Comparator.comparing(com.damoim.participation.entity.Participation::getCancelledAt, Comparator.nullsLast(Comparator.naturalOrder())).reversed())
            .map(AdminParticipationResponse::from)
            .toList();
    }
}
