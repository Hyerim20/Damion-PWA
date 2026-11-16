package com.damoim.event.repository;

import com.damoim.event.entity.Event;
import com.damoim.event.entity.EventStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EventRepository extends JpaRepository<Event, Long> {
    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @org.springframework.data.jpa.repository.Query("select e from Event e where e.id=:id")
    java.util.Optional<Event> lock(@org.springframework.data.repository.query.Param("id") Long id);

    List<Event> findByStatusInOrderByApplyEndAtAsc(List<EventStatus> statuses);

    List<Event> findByStatusIn(List<EventStatus> statuses);

    boolean existsByTitle(String title);
}
