package com.damoim.notice.service;

import com.damoim.notice.dto.NoticeUpsertRequest;
import com.damoim.notice.entity.Notice;
import com.damoim.notice.repository.NoticeRepository;
import com.damoim.notification.entity.NotificationType;
import com.damoim.notification.service.NotificationService;
import com.damoim.sync.event.AdminDataChangedEvent;
import com.damoim.sync.event.PublicDataChangedEvent;
import com.damoim.sync.event.SyncDomain;
import com.damoim.user.entity.UserRole;
import com.damoim.user.repository.UserRepository;
import jakarta.transaction.Transactional;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class NoticeCommandService {
    private final NoticeRepository repository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final ApplicationEventPublisher eventPublisher;

    public NoticeCommandService(NoticeRepository repository, UserRepository userRepository,
                                NotificationService notificationService, ApplicationEventPublisher eventPublisher) {
        this.repository = repository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
        this.eventPublisher = eventPublisher;
    }

    @Transactional
    public Notice create(NoticeUpsertRequest r) {
        Notice notice = repository.save(new Notice(r.title(), r.content(), LocalDateTime.now(), r.pinned(),
                r.category() == null ? "공지" : r.category(), r.imageUrl()));
        userRepository.findAll().stream().filter(u -> u.getRole() == UserRole.STUDENT).forEach(u ->
                notificationService.create(u, "새 공지사항이 등록되었습니다.", notice.getTitle(), NotificationType.NOTICE, "/notices/" + notice.getId()));
        publish("CREATED", notice.getId());
        return notice;
    }

    @Transactional
    public Notice update(Long id, NoticeUpsertRequest r) {
        Notice notice = repository.findById(id).orElseThrow(() -> new IllegalArgumentException("공지를 찾을 수 없습니다."));
        notice.update(r.title(), r.content(), r.pinned(), r.category(), r.imageUrl());
        publish("UPDATED", notice.getId());
        return notice;
    }

    @Transactional
    public void delete(Long id) {
        if (!repository.existsById(id)) throw new IllegalArgumentException("공지를 찾을 수 없습니다.");
        repository.deleteById(id);
        publish("DELETED", id);
    }

    private void publish(String action, Long id) {
        eventPublisher.publishEvent(PublicDataChangedEvent.of(SyncDomain.NOTICE, action, id));
        eventPublisher.publishEvent(AdminDataChangedEvent.of(SyncDomain.NOTICE, action, id));
    }
}
