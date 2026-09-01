package com.damoim.event.service;

import com.damoim.event.dto.EventSummaryResponse;
import com.damoim.event.entity.EventStatus;
import com.damoim.event.repository.EventRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class EventQueryService {
    private final EventRepository eventRepository;

    public EventQueryService(EventRepository eventRepository) {
        this.eventRepository = eventRepository;
    }

    public List<EventSummaryResponse> getOpenEvents() {
        return eventRepository.findByStatusInOrderByApplyEndAtAsc(List.of(EventStatus.OPEN, EventStatus.ALWAYS))
            .stream().map(EventSummaryResponse::from).toList();
    }

    public EventSummaryResponse getEvent(Long id) {
        return eventRepository.findById(id)
            .map(EventSummaryResponse::from)
            .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 이벤트입니다."));
    }
}
