package com.damoim.favorite.dto;

import com.damoim.favorite.entity.Favorite;

public record FavoriteResponse(Long id, Long eventId, String title, String imageUrl) {
    public static FavoriteResponse from(Favorite f) {
        return new FavoriteResponse(f.getId(), f.getEvent().getId(), f.getEvent().getTitle(), f.getEvent().getImageUrl());
    }
}
