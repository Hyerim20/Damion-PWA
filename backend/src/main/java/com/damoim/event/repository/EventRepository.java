package com.damoim.event.repository;

import com.damoim.event.entity.Event;
import com.damoim.event.entity.EventStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EventRepository extends JpaRepository<Event, Long> {
    List<Event> findByStatusInOrderByApplyEndAtAsc(List<EventStatus> statuses);
    boolean existsByTitle(String title);
}
