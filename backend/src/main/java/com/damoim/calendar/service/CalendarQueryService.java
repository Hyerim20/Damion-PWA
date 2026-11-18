package com.damoim.calendar.service;

import com.damoim.calendar.dto.CalendarItemResponse;
import com.damoim.calendar.repository.CalendarItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class CalendarQueryService {
    private final CalendarItemRepository repository;

    public CalendarQueryService(CalendarItemRepository repository) {
        this.repository = repository;
    }

    public List<CalendarItemResponse> getMonth(int year, int month) {
        LocalDate first = LocalDate.of(year, month, 1);
        LocalDate lastExclusive = first.plusMonths(1);
        return repository.findByStartsAtBetweenOrderByStartsAtAsc(first.atStartOfDay(), lastExclusive.atStartOfDay())
                .stream().map(CalendarItemResponse::from).toList();
    }
}
