package com.damoim.payment;

import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import jakarta.persistence.LockModeType;

import java.util.*;
import java.time.LocalDateTime;

public interface PaymentOrderRepository extends JpaRepository<PaymentOrder, String> {
    Optional<PaymentOrder> findByActiveKey(String key);

    List<PaymentOrder> findByUserIdOrderByCreatedAtDesc(Long userId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from PaymentOrder p where p.id=:id")
    Optional<PaymentOrder> lock(@Param("id") String id);

    @Query("select count(p) from PaymentOrder p where p.eventId=:eventId and ((p.status='READY' and p.expiresAt>:now) or p.status in ('PROCESSING','UNKNOWN','REVIEW'))")
    long held(@Param("eventId") Long eventId, @Param("now") LocalDateTime now);

    List<PaymentOrder> findTop20ByStatusInAndNextAttemptAtBeforeOrderByNextAttemptAtAsc(Collection<String> statuses, LocalDateTime now);

    long countByStatus(String status);

    long countByEventId(Long eventId);
}
