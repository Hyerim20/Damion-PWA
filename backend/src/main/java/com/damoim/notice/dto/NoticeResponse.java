package com.damoim.notice.dto;

import com.damoim.notice.entity.Notice;

import java.time.LocalDateTime;

public record NoticeResponse(Long id, String title, String content, LocalDateTime publishedAt, boolean pinned,
                             String category, String imageUrl) {
    public static NoticeResponse from(Notice notice) {
        return new NoticeResponse(notice.getId(), notice.getTitle(), notice.getContent(), notice.getPublishedAt(), notice.isPinned(), notice.getCategory(), notice.getImageUrl());
    }
}
