package com.damoim.chat.service;

import com.damoim.auth.security.CurrentUser;
import com.damoim.chat.dto.*;
import com.damoim.chat.entity.*;
import com.damoim.chat.repository.*;
import com.damoim.notification.entity.NotificationType;
import com.damoim.notification.service.NotificationService;
import com.damoim.sync.event.AdminDataChangedEvent;
import com.damoim.sync.event.SyncDomain;
import com.damoim.user.entity.User;
import com.damoim.user.entity.UserRole;
import com.damoim.user.repository.UserRepository;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ChatService {
    private final ChatConversationRepository conversations;
    private final ChatMessageRepository messages;
    private final CurrentUser currentUser;
    private final UserRepository users;
    private final NotificationService notifications;
    private final ApplicationEventPublisher eventPublisher;

    public ChatService(ChatConversationRepository conversations, ChatMessageRepository messages, CurrentUser currentUser,
                       UserRepository users, NotificationService notifications, ApplicationEventPublisher eventPublisher) {
        this.conversations = conversations;
        this.messages = messages;
        this.currentUser = currentUser;
        this.users = users;
        this.notifications = notifications;
        this.eventPublisher = eventPublisher;
    }

    @Transactional
    public ChatConversationResponse createOrReuse(CreateChatConversationRequest request) {
        User user = currentUser.requireUser();
        if (request.sourceBotConversationId() != null && !request.sourceBotConversationId().isBlank()) {
            var existing = conversations.findFirstByUserIdAndSourceBotConversationIdAndStatusNotOrderByUpdatedAtDesc(user.getId(), request.sourceBotConversationId(), ChatConversationStatus.CLOSED);
            if (existing.isPresent()) return detailed(existing.get());
        }
        ChatConversation c = conversations.save(new ChatConversation(user, request.sourceBotConversationId(), "학생회 상담"));
        messages.save(new ChatMessage(c, ChatSenderType.SYSTEM, null, "AI 상담에서 학생회 상담으로 연결되었습니다."));
        messages.save(new ChatMessage(c, ChatSenderType.COUNCIL, null, "안녕하세요. 학생회 상담입니다. AI 챗봇에서 해결되지 않은 내용을 이어서 도와드릴게요."));
        if (request.initialMessage() != null && !request.initialMessage().isBlank()) {
            messages.save(new ChatMessage(c, ChatSenderType.USER, user.getId(), request.initialMessage().trim()));
            c.markWaiting();
        }
        notifyAdmins(
                "새 상담 문의가 접수되었습니다.",
                user.getName() + "님이 학생회 상담을 요청했습니다.",
                c.getId()
        );
        publish("CONVERSATION_CREATED", c.getId());
        return detailed(c);
    }

    @Transactional(readOnly = true)
    public List<ChatConversationResponse> mine() {
        return conversations.findByUserIdOrderByUpdatedAtDesc(currentUser.requireUserId()).stream().map(this::detailed).toList();
    }

    @Transactional(readOnly = true)
    public List<ChatConversationResponse> adminAll() {
        requireAdmin();
        return conversations.findAllByOrderByUpdatedAtDesc().stream().map(this::detailed).toList();
    }

    @Transactional(readOnly = true)
    public ChatConversationResponse getMine(Long id) {
        ChatConversation c = requireConversation(id);
        if (!c.getUser().getId().equals(currentUser.requireUserId()))
            throw new IllegalStateException("상담 접근 권한이 없습니다.");
        return detailed(c);
    }

    @Transactional(readOnly = true)
    public ChatConversationResponse getAdmin(Long id) {
        requireAdmin();
        return detailed(requireConversation(id));
    }

    @Transactional
    public ChatMessageResponse sendAsCurrentUser(ChatSendRequest request) {
        return sendAsUser(currentUser.requireUserId(), request);
    }

    @Transactional
    public ChatMessageResponse sendAsUser(Long userId, ChatSendRequest request) {
        User user = users.findById(userId).orElseThrow(() -> new IllegalStateException("사용자 정보를 찾을 수 없습니다."));
        ChatConversation c = requireConversation(request.conversationId());
        if (user.getRole() != UserRole.STUDENT) throw new IllegalStateException("학생 사용자만 상담 메시지를 보낼 수 있습니다.");
        if (!c.getUser().getId().equals(user.getId())) throw new IllegalStateException("상담 접근 권한이 없습니다.");
        if (c.getStatus() == ChatConversationStatus.CLOSED) throw new IllegalStateException("종료된 상담입니다.");
        ChatMessage m = messages.save(new ChatMessage(c, ChatSenderType.USER, user.getId(), request.content().trim()));
        c.markWaiting();
        String preview = request.content().trim().substring(0, Math.min(100, request.content().trim().length()));
        notifyAdmins("새 상담 메시지가 도착했습니다.", user.getName() + " · " + preview, c.getId());
        publish("USER_MESSAGE", c.getId());
        return ChatMessageResponse.from(m, c.getUser().getId());
    }

    @Transactional
    public ChatMessageResponse sendAsAdmin(Long adminUserId, ChatSendRequest request, boolean close) {
        User admin = users.findById(adminUserId).orElseThrow();
        if (admin.getRole() != UserRole.ADMIN) throw new IllegalStateException("관리자 권한이 필요합니다.");
        ChatConversation c = requireConversation(request.conversationId());
        if (c.getStatus() == ChatConversationStatus.CLOSED && !close) throw new IllegalStateException("종료된 상담입니다.");
        ChatMessage m = messages.save(new ChatMessage(c, ChatSenderType.COUNCIL, adminUserId, request.content().trim()));
        if (close) c.close();
        else c.markInProgress();
        notifications.create(c.getUser(), "학생회에서 답변이 도착했습니다.", request.content().trim().substring(0, Math.min(100, request.content().trim().length())), NotificationType.INQUIRY, "/inquiries/" + c.getId() + "/chat");
        publish(close ? "ADMIN_MESSAGE_CLOSED" : "ADMIN_MESSAGE", c.getId());
        return ChatMessageResponse.from(m, c.getUser().getId());
    }

    @Transactional
    public void closeAdmin(Long id) {
        requireAdmin();
        requireConversation(id).close();
        publish("CLOSED", id);
    }

    @Transactional(readOnly = true)
    public boolean canAccess(Long conversationId, Long userId, boolean admin) {
        ChatConversation c = requireConversation(conversationId);
        return admin || c.getUser().getId().equals(userId);
    }

    @Transactional(readOnly = true)
    public ChatConversationResponse detailed(ChatConversation c) {
        return ChatConversationResponse.from(
                c,
                messages.findByConversationIdOrderByCreatedAtAsc(c.getId()).stream()
                        .map(m -> ChatMessageResponse.from(m, c.getUser().getId()))
                        .toList()
        );
    }

    private void publish(String action, Long id) {
        eventPublisher.publishEvent(AdminDataChangedEvent.of(SyncDomain.CHAT, action, id));
        eventPublisher.publishEvent(AdminDataChangedEvent.of(SyncDomain.DASHBOARD, action, id));
    }

    private void notifyAdmins(String title, String body, Long conversationId) {
        for (User admin : users.findByRole(UserRole.ADMIN)) {
            notifications.create(admin, title, body, NotificationType.INQUIRY, "/admin/inquiries");
        }
    }

    private ChatConversation requireConversation(Long id) {
        return conversations.findById(id).orElseThrow(() -> new IllegalArgumentException("상담을 찾을 수 없습니다."));
    }

    private void requireAdmin() {
        if (currentUser.requireUser().getRole() != UserRole.ADMIN) throw new IllegalStateException("관리자 권한이 필요합니다.");
    }
}
