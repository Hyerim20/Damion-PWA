package com.damoim.favorite.service;

import com.damoim.auth.security.CurrentUser;
import com.damoim.event.entity.Event;
import com.damoim.event.repository.EventRepository;
import com.damoim.favorite.dto.FavoriteResponse;
import com.damoim.favorite.entity.Favorite;
import com.damoim.favorite.repository.FavoriteRepository;
import com.damoim.user.entity.User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class FavoriteService {
    private final FavoriteRepository favoriteRepository;
    private final EventRepository eventRepository;
    private final CurrentUser currentUser;

    public FavoriteService(FavoriteRepository favoriteRepository, EventRepository eventRepository, CurrentUser currentUser) {
        this.favoriteRepository = favoriteRepository;
        this.eventRepository = eventRepository;
        this.currentUser = currentUser;
    }

    @Transactional(readOnly = true)
    public List<FavoriteResponse> mine() {
        return favoriteRepository.findByUserIdOrderByCreatedAtDesc(currentUser.requireUserId()).stream().map(FavoriteResponse::from).toList();
    }

    @Transactional
    public boolean toggle(Long eventId) {
        Long userId = currentUser.requireUserId();
        var existing = favoriteRepository.findByUserIdAndEventId(userId, eventId);
        if (existing.isPresent()) {
            favoriteRepository.delete(existing.get());
            return false;
        }
        User user = currentUser.requireUser();
        Event event = eventRepository.findById(eventId).orElseThrow(() -> new IllegalArgumentException("이벤트를 찾을 수 없습니다."));
        favoriteRepository.save(new Favorite(user, event));
        return true;
    }
}
