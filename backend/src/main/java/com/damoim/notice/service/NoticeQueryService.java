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
        // 사용자 전체 공지 페이지가 관리자 등록 공지를 모두 볼 수 있도록 전체 목록을 반환한다.
        // 홈 화면은 프론트 NoticeList에서 최신 4건만 잘라서 표시한다.
        return noticeRepository.findAllByOrderByPinnedDescPublishedAtDesc().stream().map(NoticeResponse::from).toList();
    }

    public NoticeResponse getNotice(Long id) {
        return noticeRepository.findById(id).map(NoticeResponse::from).orElseThrow();
    }
}
