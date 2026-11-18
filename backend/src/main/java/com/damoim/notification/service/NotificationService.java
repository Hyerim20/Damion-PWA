package com.damoim.notification.service;

import com.damoim.auth.security.CurrentUser;
import com.damoim.notification.dto.NotificationResponse;
import com.damoim.notification.entity.Notification;
import com.damoim.notification.entity.NotificationType;
import com.damoim.notification.repository.NotificationRepository;
import com.damoim.user.entity.User;
import com.damoim.notification.stream.NotificationCreatedEvent;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class NotificationService {
    private final NotificationRepository repository;
    private final CurrentUser currentUser;
    private final ApplicationEventPublisher events;

    public NotificationService(NotificationRepository repository, CurrentUser currentUser, ApplicationEventPublisher events) {
        this.repository = repository;
        this.currentUser = currentUser;
        this.events = events;
    }

    @Transactional
    public Notification create(User user, String title, String body, NotificationType type, String targetUrl) {
        Notification saved = repository.save(new Notification(user, title, body, type, targetUrl));
        events.publishEvent(new NotificationCreatedEvent(user.getId(), NotificationResponse.from(saved)));
        return saved;
    }

    @Transactional
    public NotificationResponse createPromotionPreview() {
        Notification saved = create(
                currentUser.requireUser(),
                "행사 추천 알림 미리보기",
                "참여가 필요한 행사나 설문이 생기면 이런 팝업으로 알려드려요.",
                NotificationType.PROMOTION,
                "/events"
        );
        return NotificationResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> allMine() {
        return repository.findByUserIdOrderByCreatedAtDesc(currentUser.requireUserId()).stream().map(NotificationResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> unreadPreview() {
        return repository.findTop5ByUserIdAndReadFlagFalseOrderByCreatedAtDesc(currentUser.requireUserId()).stream().map(NotificationResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public long unreadCount() {
        return repository.countByUserIdAndReadFlagFalse(currentUser.requireUserId());
    }

    @Transactional
    public void markRead(Long id) {
        Notification notification = repository.findById(id).orElseThrow(() -> new IllegalArgumentException("알림을 찾을 수 없습니다."));
        if (!notification.getUser().getId().equals(currentUser.requireUserId()))
            throw new IllegalStateException("알림 접근 권한이 없습니다.");
        notification.markRead();
    }

    @Transactional
    public void markAllRead() {
        repository.markAllRead(currentUser.requireUserId());
    }
}
