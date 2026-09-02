package com.damoim.calendar.repository;

import com.damoim.calendar.entity.CalendarItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;
import java.util.List;

public interface CalendarItemRepository extends JpaRepository<CalendarItem, Long> {
    List<CalendarItem> findByStartsAtBetweenOrderByStartsAtAsc(LocalDateTime from, LocalDateTime to);
}
