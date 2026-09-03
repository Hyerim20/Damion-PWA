package com.damoim.feepayer.controller;

import com.damoim.feepayer.dto.FeePayerResponse;
import com.damoim.feepayer.dto.FeePayerUpdateRequest;
import com.damoim.feepayer.dto.FeeUploadResult;
import com.damoim.feepayer.service.FeePayerService;
import com.damoim.global.api.ApiResponse;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

@RestController
@RequestMapping("/api/admin/fee-payers")
public class FeePayerAdminController {
    private final FeePayerService service;
    public FeePayerAdminController(FeePayerService service) { this.service = service; }

    @GetMapping
    public ApiResponse<List<FeePayerResponse>> list() {
        return ApiResponse.ok(service.findAll().stream().map(FeePayerResponse::from).toList());
    }

    @PatchMapping("/{id}")
    public ApiResponse<FeePayerResponse> update(@PathVariable Long id, @RequestBody FeePayerUpdateRequest request) {
        return ApiResponse.ok(FeePayerResponse.from(service.updateStatus(id, request.paid(), request.verified())));
    }

    @PostMapping(value = "/upload", consumes = "multipart/form-data")
    public ApiResponse<FeeUploadResult> upload(@RequestPart("file") MultipartFile file) {
        return ApiResponse.ok(service.replaceWithCsv(file));
    }
}
