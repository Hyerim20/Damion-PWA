package com.damoim.event.service;

import com.damoim.event.dto.EventSummaryResponse;
import com.damoim.event.entity.EventStatus;
import com.damoim.event.repository.EventRepository;
import com.damoim.participation.entity.ParticipationStatus;
import com.damoim.participation.repository.ParticipationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class EventQueryService {
    private final EventRepository eventRepository;
    private final ParticipationRepository participationRepository;

    public EventQueryService(EventRepository eventRepository, ParticipationRepository participationRepository) {
        this.eventRepository = eventRepository;
        this.participationRepository = participationRepository;
    }

    public List<EventSummaryResponse> getOpenEvents() {
        return eventRepository.findByStatusInOrderByApplyEndAtAsc(List.of(EventStatus.SCHEDULED, EventStatus.OPEN, EventStatus.ALWAYS))
                .stream().map(e -> EventSummaryResponse.from(e, participationRepository.countActiveByEvent(e.getId(), List.of(ParticipationStatus.APPLIED, ParticipationStatus.PAYMENT_REQUIRED, ParticipationStatus.PAID)))).toList();
    }

    public List<EventSummaryResponse> getAllEvents() {
        return eventRepository.findAll().stream()
                .map(e -> EventSummaryResponse.from(e, participationRepository.countActiveByEvent(e.getId(), List.of(ParticipationStatus.APPLIED, ParticipationStatus.PAYMENT_REQUIRED, ParticipationStatus.PAID))))
                .sorted((a, b) -> {
                    if (a.applyEndAt() == null && b.applyEndAt() == null) return Long.compare(b.id(), a.id());
                    if (a.applyEndAt() == null) return 1;
                    if (b.applyEndAt() == null) return -1;
                    return a.applyEndAt().compareTo(b.applyEndAt());
                }).toList();
    }

    public EventSummaryResponse getEvent(Long id) {
        return eventRepository.findById(id)
                .map(e -> EventSummaryResponse.from(e, participationRepository.countActiveByEvent(e.getId(), List.of(ParticipationStatus.APPLIED, ParticipationStatus.PAYMENT_REQUIRED, ParticipationStatus.PAID))))
                .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 이벤트입니다."));
    }
}
