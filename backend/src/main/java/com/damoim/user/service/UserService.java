package com.damoim.user.service;

import com.damoim.auth.security.CurrentUser;
import com.damoim.user.dto.ProfileUpdateRequest;
import com.damoim.user.dto.UserResponse;
import com.damoim.user.entity.User;
import com.damoim.user.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {
    private final UserRepository userRepository;
    private final CurrentUser currentUser;

    public UserService(UserRepository userRepository, CurrentUser currentUser) {
        this.userRepository = userRepository;
        this.currentUser = currentUser;
    }

    @Transactional(readOnly = true)
    public UserResponse me() {
        return UserResponse.from(currentUser.requireUser());
    }

    @Transactional
    public UserResponse updateProfile(ProfileUpdateRequest request) {
        User user = currentUser.requireUser();
        user.updateProfile(request.name(), request.phone(), request.major(), request.grade());
        return UserResponse.from(user);
    }

}
