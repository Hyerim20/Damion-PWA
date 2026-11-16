package com.damoim.notice.repository;

import com.damoim.notice.entity.Notice;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NoticeRepository extends JpaRepository<Notice, Long> {
    List<Notice> findTop5ByOrderByPinnedDescPublishedAtDesc();

    List<Notice> findAllByOrderByPinnedDescPublishedAtDesc();
}
