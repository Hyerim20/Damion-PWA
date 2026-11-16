package com.damoim.feepayer.dto;

import com.damoim.user.entity.User;

public record AdminMemberResponse(
        Long id,
        String email,
        String studentId,
        String name,
        String phone,
        String major,
        String grade,
        boolean paid,
        boolean verified,
        String loginType
) {
    public static AdminMemberResponse from(User user) {
        return new AdminMemberResponse(
                user.getId(), user.getEmail(), user.getStudentId(), user.getName(), user.getPhone(),
                user.getMajor(), user.getGrade(), user.isFeePaid(), user.isIdentityVerified(),
                user.getSocialType().name()
        );
    }
}
