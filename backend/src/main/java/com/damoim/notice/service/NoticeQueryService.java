package com.damoim.notice.service;

import com.damoim.notice.dto.NoticeResponse;
import com.damoim.notice.repository.NoticeRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class NoticeQueryService {
    private final NoticeRepository noticeRepository;

    public NoticeQueryService(NoticeRepository noticeRepository) {
        this.noticeRepository = noticeRepository;
    }

    public List<NoticeResponse> getRecentNotices() {
        return noticeRepository.findTop5ByOrderByPinnedDescPublishedAtDesc().stream().map(NoticeResponse::from).toList();
    }

    public NoticeResponse getNotice(Long id) {
        return noticeRepository.findById(id).map(NoticeResponse::from).orElseThrow();
    }
}
