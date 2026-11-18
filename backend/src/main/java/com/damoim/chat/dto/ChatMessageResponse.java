package com.damoim.chat.dto;

import com.damoim.chat.entity.ChatMessage;

import java.time.LocalDateTime;

/**
 * senderUserId를 항상 포함한다. UI는 role 문자열보다 실제 발신자 id를 우선 사용해
 * 학생/학생회 방향을 판별하므로 모든 학생 계정에서 동일하게 동작한다.
 */
public record ChatMessageResponse(
        Long id,
        Long conversationId,
        Long senderUserId,
        String role,
        String text,
        String status,
        LocalDateTime createdAt
) {
    public static ChatMessageResponse from(ChatMessage m) {
        return from(m, m.getConversation().getUser().getId());
    }

    public static ChatMessageResponse from(ChatMessage m, Long conversationOwnerUserId) {
        String role;
        if (m.getSenderType().name().equals("SYSTEM")) {
            role = "system";
        } else if (m.getSenderUserId() != null && conversationOwnerUserId != null
                && m.getSenderUserId().equals(conversationOwnerUserId)) {
            // 과거 버전에서 sender_type이 잘못 기록되었더라도 sender_user_id가 상담 주인과 같으면 학생 메시지로 복구한다.
            role = "user";
        } else {
            role = switch (m.getSenderType()) {
                case USER -> "user";
                case COUNCIL -> "council";
                case SYSTEM -> "system";
            };
        }
        return new ChatMessageResponse(
                m.getId(),
                m.getConversation().getId(),
                m.getSenderUserId(),
                role,
                m.getContent(),
                m.getConversation().getStatus().name(),
                m.getCreatedAt()
        );
    }
}
