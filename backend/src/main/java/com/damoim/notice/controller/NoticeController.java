package com.damoim.notice.controller;

import com.damoim.global.api.ApiResponse;
import com.damoim.notice.dto.NoticeResponse;
import com.damoim.notice.service.NoticeQueryService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notices")
public class NoticeController {
    private final NoticeQueryService noticeQueryService;

    public NoticeController(NoticeQueryService noticeQueryService) {
        this.noticeQueryService = noticeQueryService;
    }

    @GetMapping
    public ApiResponse<List<NoticeResponse>> getRecentNotices() {
        return ApiResponse.ok(noticeQueryService.getRecentNotices());
    }

    @GetMapping("/{id}")
    public ApiResponse<NoticeResponse> getNotice(@PathVariable Long id) {
        return ApiResponse.ok(noticeQueryService.getNotice(id));
    }
}
