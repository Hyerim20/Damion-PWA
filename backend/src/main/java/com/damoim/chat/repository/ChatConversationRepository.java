package com.damoim.chat.repository;

import com.damoim.chat.entity.ChatConversation;
import com.damoim.chat.entity.ChatConversationStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.time.LocalDateTime;

public interface ChatConversationRepository extends JpaRepository<ChatConversation, Long> {
    List<ChatConversation> findByUserIdOrderByUpdatedAtDesc(Long userId);

    List<ChatConversation> findAllByOrderByUpdatedAtDesc();

    Optional<ChatConversation> findFirstByUserIdAndSourceBotConversationIdAndStatusNotOrderByUpdatedAtDesc(Long userId, String sourceBotConversationId, ChatConversationStatus status);

    long countByCreatedAtAfter(LocalDateTime after);
}
