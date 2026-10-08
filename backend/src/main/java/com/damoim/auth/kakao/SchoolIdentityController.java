package com.damoim.auth.kakao;

import com.damoim.auth.security.CurrentUser;
import com.damoim.auth.service.EmailVerificationService;
import com.damoim.global.api.ApiResponse;
import com.damoim.user.dto.UserResponse;
import com.damoim.user.repository.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users/school-identity")
public class SchoolIdentityController {
    private final CurrentUser current;
    private final EmailVerificationService email;
    private final UserRepository users;

    public SchoolIdentityController(CurrentUser current, EmailVerificationService email, UserRepository users) {
        this.current = current;
        this.email = email;
        this.users = users;
    }

    public record Identity(
        @Email @NotBlank String email,
        @NotBlank String name,
        @NotBlank @Size(max = 30) String studentId,
        @NotBlank @Size(max = 30) String phone,
        String major,
        String grade
    ) {}

    @PostMapping
    @Transactional
    public Object complete(@Valid @RequestBody Identity request) {
        var user = current.requireUser();
        if (user.isIdentityVerified()) throw new IllegalStateException("이미 인증된 계정입니다.");
        if (users.existsByEmail(request.email()) || users.existsByStudentId(request.studentId())) {
            throw new IllegalStateException("이미 가입된 이메일 또는 학번입니다. 기존 계정으로 로그인해 주세요.");
        }
        email.requireVerified(request.email());
        user.completeSchoolIdentity(
            request.email().toLowerCase(),
            request.name(),
            request.studentId(),
            request.phone(),
            request.major(),
            request.grade()
        );
        return ApiResponse.ok(UserResponse.from(users.save(user)));
    }
}
