package com.damoim.user.dto;

import com.damoim.user.entity.User;

public record UserResponse(
        Long id,
        String email,
        String name,
        String studentId,
        String phone,
        String major,
        String grade,
        String role,
        boolean feePaid,
        boolean identityVerified
) {
    public static UserResponse from(User user) {
        return new UserResponse(
                user.getId(), user.getEmail(), user.getName(), user.getStudentId(), user.getPhone(),
                user.getMajor(), user.getGrade(), user.getRole().name(), user.isFeePaid(), user.isIdentityVerified()
        );
    }
}
