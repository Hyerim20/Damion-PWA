package com.damoim.user.repository;

import com.damoim.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findBySocialTypeAndSocialId(com.damoim.user.entity.SocialType socialType, String socialId);

    java.util.List<User> findByRole(com.damoim.user.entity.UserRole role);

    Optional<User> findByEmail(String email);

    Optional<User> findByStudentId(String studentId);

    Optional<User> findByStudentIdAndNameAndPhone(String studentId, String name, String phone);

    boolean existsByEmail(String email);

    boolean existsByStudentId(String studentId);

    long countByCreatedAtAfter(LocalDateTime after);
}
