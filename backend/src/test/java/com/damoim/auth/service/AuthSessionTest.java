package com.damoim.auth.service;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.damoim.auth.security.JwtTokenProvider;
import com.damoim.auth.dto.*;
import com.damoim.auth.exception.AuthenticationExpiredException;
import com.damoim.user.entity.*;
import com.damoim.user.repository.UserRepository;
import com.damoim.feepayer.repository.FeePayerRepository;
import org.springframework.data.redis.core.*;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.*;
import java.time.Duration;

class AuthSessionTest {
    @Test
    void independentSessionsAndLogout() {
        var jwt = new JwtTokenProvider("0123456789012345678901234567890123456789", 1800, 1209600);
        var redis = mock(StringRedisTemplate.class);
        ValueOperations<String, String> values = mock(ValueOperations.class);
        when(redis.opsForValue()).thenReturn(values);
        Map<String, String> store = new HashMap<>();
        doAnswer(i -> {
            store.put(i.getArgument(0), i.getArgument(1));
            return null;
        }).when(values).set(anyString(), anyString(), any(Duration.class));
        when(values.get(anyString())).thenAnswer(i -> store.get(i.getArgument(0)));
        when(redis.delete(anyString())).thenAnswer(i -> store.remove(i.getArgument(0)) != null);
        var users = mock(UserRepository.class);
        var user = mock(User.class);
        when(user.getId()).thenReturn(1L);
        when(user.getRole()).thenReturn(UserRole.STUDENT);
        when(user.getEmail()).thenReturn("test@invalid.example");
        when(users.findById(1L)).thenReturn(Optional.of(user));
        var service = new AuthService(users, mock(FeePayerRepository.class), mock(PasswordEncoder.class), jwt, redis, mock(EmailVerificationService.class));
        var first = service.issue(user);
        var second = service.issue(user);
        assertNotEquals(first.refreshToken(), second.refreshToken());
        assertEquals(2, store.size());
        assertEquals(first.refreshToken(), service.reissue(new ReissueRequest(first.refreshToken())).refreshToken());
        assertEquals(second.refreshToken(), service.reissue(new ReissueRequest(second.refreshToken())).refreshToken());
        service.logout(new LogoutRequest(first.refreshToken()));
        assertThrows(AuthenticationExpiredException.class, () -> service.reissue(new ReissueRequest(first.refreshToken())));
        assertNotNull(service.reissue(new ReissueRequest(second.refreshToken())).accessToken());
        assertThrows(AuthenticationExpiredException.class, () -> service.reissue(new ReissueRequest(second.accessToken())));
        assertThrows(AuthenticationExpiredException.class, () -> service.reissue(new ReissueRequest("malformed-token")));
    }
}
