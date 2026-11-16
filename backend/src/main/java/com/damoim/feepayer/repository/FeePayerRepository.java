package com.damoim.feepayer.repository;

import com.damoim.feepayer.entity.FeePayer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.time.LocalDateTime;

public interface FeePayerRepository extends JpaRepository<FeePayer, Long> {
    long countByPaidTrue();

    long countByPaidFalse();

    long countByPaidTrueAndUploadedAtAfter(LocalDateTime after);

    Optional<FeePayer> findFirstByStudentIdAndName(String studentId, String name);

    Optional<FeePayer> findFirstByStudentIdAndNameAndPhone(String studentId, String name, String phone);

    Optional<FeePayer> findFirstByStudentId(String studentId);
}
