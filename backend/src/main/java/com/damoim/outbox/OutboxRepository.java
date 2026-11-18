package com.damoim.outbox;

import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import jakarta.persistence.LockModeType;

import java.util.*;
import java.time.LocalDateTime;

public interface OutboxRepository extends JpaRepository<OutboxEntry, Long> {
    List<OutboxEntry> findTop20ByStatusAndNextAttemptAtBeforeOrderByIdAsc(String status, LocalDateTime now);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select o from OutboxEntry o where o.id=:id")
    Optional<OutboxEntry> lock(@Param("id") Long id);

    long countByStatus(String status);
}
