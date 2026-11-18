package com.damoim.user.controller;

import com.damoim.global.api.ApiResponse;
import com.damoim.user.dto.ProfileUpdateRequest;
import com.damoim.user.dto.UserResponse;
import com.damoim.user.service.UserService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users/me")
public class UserController {
    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public ApiResponse<UserResponse> me() {
        return ApiResponse.ok(userService.me());
    }

    @PutMapping
    public ApiResponse<UserResponse> update(@Valid @RequestBody ProfileUpdateRequest request) {
        return ApiResponse.ok(userService.updateProfile(request));
    }

}
