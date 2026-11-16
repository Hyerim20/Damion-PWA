package com.damoim.notice.controller;

import com.damoim.global.api.ApiResponse;
import com.damoim.notice.dto.NoticeResponse;
import com.damoim.notice.dto.NoticeUpsertRequest;
import com.damoim.notice.service.NoticeCommandService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/notices")
public class AdminNoticeController {
    private final NoticeCommandService service;

    public AdminNoticeController(NoticeCommandService service) {
        this.service = service;
    }

    @PostMapping
    public ApiResponse<NoticeResponse> create(@Valid @RequestBody NoticeUpsertRequest r) {
        return ApiResponse.ok(NoticeResponse.from(service.create(r)));
    }

    @PutMapping("/{id}")
    public ApiResponse<NoticeResponse> update(@PathVariable Long id, @Valid @RequestBody NoticeUpsertRequest r) {
        return ApiResponse.ok(NoticeResponse.from(service.update(id, r)));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ApiResponse.ok(null);
    }
}
