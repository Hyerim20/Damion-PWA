package com.damoim.participation.repository;

import com.damoim.participation.entity.Participation;
import com.damoim.participation.entity.ParticipationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface ParticipationRepository extends JpaRepository<Participation, Long> {
    Optional<Participation> findByUserIdAndEventId(Long userId, Long eventId);
    List<Participation> findByUserIdOrderByAppliedAtDesc(Long userId);
    long countByEventIdAndStatusIn(Long eventId, Collection<ParticipationStatus> statuses);
    long countByEventId(Long eventId);
    long countByStatusIn(Collection<ParticipationStatus> statuses);
    long countByAppliedAtAfterAndStatusIn(LocalDateTime after, Collection<ParticipationStatus> statuses);

    @Query("select count(p) from Participation p where p.status in :statuses and p.event.id = :eventId")
    long countActiveByEvent(@Param("eventId") Long eventId, @Param("statuses") Collection<ParticipationStatus> statuses);
}
