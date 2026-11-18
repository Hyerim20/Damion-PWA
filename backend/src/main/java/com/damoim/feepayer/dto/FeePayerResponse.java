package com.damoim.feepayer.dto;

import com.damoim.feepayer.entity.FeePayer;

public record FeePayerResponse(Long id, String studentId, String name, String phone, boolean paid, boolean verified) {
    public static FeePayerResponse from(FeePayer f) {
        return new FeePayerResponse(f.getId(), f.getStudentId(), f.getName(), f.getPhone(), f.isPaid(), f.isVerified());
    }
}
