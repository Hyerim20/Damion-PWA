package com.damoim.auth.controller;

import com.damoim.auth.dto.*;
import com.damoim.auth.service.AuthService;
import com.damoim.auth.service.EmailVerificationService;
import com.damoim.global.api.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService authService;
    private final EmailVerificationService emailVerificationService;

    public AuthController(AuthService authService, EmailVerificationService emailVerificationService) {
        this.authService = authService;
        this.emailVerificationService = emailVerificationService;
    }

    @PostMapping("/email/send-code")
    public ApiResponse<SendEmailCodeResponse> sendCode(@Valid @RequestBody SendEmailCodeRequest request) {
        return ApiResponse.ok(emailVerificationService.sendCode(request.email()));
    }

    @PostMapping("/email/verify-code")
    public ApiResponse<Void> verifyCode(@Valid @RequestBody VerifyEmailCodeRequest request) {
        emailVerificationService.verify(request.email(), request.code());
        return ApiResponse.ok(null);
    }

    @PostMapping("/signup")
    public ApiResponse<AuthResponse> signup(@Valid @RequestBody SignupRequest request) {
        return ApiResponse.ok(authService.signup(request));
    }

    @PostMapping("/login")
    public ApiResponse<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ApiResponse.ok(authService.login(request));
    }

    @PostMapping("/reissue")
    public ApiResponse<AuthResponse> reissue(@Valid @RequestBody ReissueRequest request) {
        return ApiResponse.ok(authService.reissue(request));
    }

    @PostMapping("/logout")
    public ApiResponse<Void> logout(@Valid @RequestBody LogoutRequest request) {
        authService.logout(request);
        return ApiResponse.ok(null);
    }
}
