package com.damoim.auth.service;

import com.damoim.auth.dto.*;
import com.damoim.auth.exception.AuthenticationExpiredException;
import com.damoim.auth.security.JwtTokenProvider;
import com.damoim.feepayer.repository.FeePayerRepository;
import com.damoim.feepayer.entity.FeePayer;
import com.damoim.user.dto.UserResponse;
import com.damoim.user.entity.User;
import com.damoim.user.entity.UserRole;
import com.damoim.user.repository.UserRepository;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;

@Service
public class AuthService {
    private final UserRepository userRepository;
    private final FeePayerRepository feePayerRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final StringRedisTemplate redisTemplate;
    private final EmailVerificationService emailVerificationService;

    public AuthService(UserRepository userRepository, FeePayerRepository feePayerRepository,
                       PasswordEncoder passwordEncoder, JwtTokenProvider jwtTokenProvider,
                       StringRedisTemplate redisTemplate, EmailVerificationService emailVerificationService) {
        this.userRepository = userRepository;
        this.feePayerRepository = feePayerRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenProvider = jwtTokenProvider;
        this.redisTemplate = redisTemplate;
        this.emailVerificationService = emailVerificationService;
    }

    @Transactional
    public AuthResponse signup(SignupRequest request) {
        String email = request.email().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) throw new IllegalArgumentException("이미 가입된 이메일입니다.");
        if (userRepository.existsByStudentId(request.studentId())) throw new IllegalArgumentException("이미 등록된 학번입니다.");
        emailVerificationService.requireVerified(email);

        boolean feePaid = feePayerRepository.findFirstByStudentIdAndNameAndPhone(
            request.studentId().trim(), request.name().trim(), request.phone().trim()
        ).map(x -> x.isPaid()).orElse(false);

        User user = userRepository.save(new User(
            email, passwordEncoder.encode(request.password()), request.name().trim(), request.studentId().trim(),
            request.phone().trim(), request.major(), request.grade(), UserRole.STUDENT, feePaid, true
        ));
        feePayerRepository.findFirstByStudentIdAndNameAndPhone(user.getStudentId(), user.getName(), user.getPhone())
            .orElseGet(() -> feePayerRepository.save(new FeePayer(
                user.getStudentId(), user.getName(), user.getPhone(), user.isFeePaid(), user.isIdentityVerified()
            )));
        return issue(user);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.email().trim().toLowerCase())
            .orElseThrow(() -> new IllegalArgumentException("이메일 또는 비밀번호가 올바르지 않습니다."));
        if (user.getPassword() == null || !passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new IllegalArgumentException("이메일 또는 비밀번호가 올바르지 않습니다.");
        }
        return issue(user);
    }

    public AuthResponse reissue(ReissueRequest request) {
        try {
            var claims = jwtTokenProvider.parse(request.refreshToken());
            if (!"refresh".equals(claims.get("type"))) throw new AuthenticationExpiredException();
            String sid = claims.get("sid", String.class);
            if (sid == null || !request.refreshToken().equals(redisTemplate.opsForValue().get(refreshKey(sid))))
                throw new AuthenticationExpiredException();
            User user = userRepository.findById(Long.valueOf(claims.getSubject()))
                .orElseThrow(AuthenticationExpiredException::new);
            // Keep the session's absolute lifetime; concurrent tabs cannot invalidate each other.
            return new AuthResponse(jwtTokenProvider.createAccessToken(user, sid), request.refreshToken(),
                jwtTokenProvider.getAccessExpirationSeconds(), UserResponse.from(user));
        } catch (AuthenticationExpiredException e) {
            throw e;
        } catch (Exception e) {
            // Invalid, malformed and cryptographically expired refresh tokens all mean the same thing to the client.
            throw new AuthenticationExpiredException();
        }
    }

    public void logout(LogoutRequest request) {
        try {
            var claims = jwtTokenProvider.parse(request.refreshToken());
            String sid = claims.get("sid", String.class);
            if ("refresh".equals(claims.get("type")) && sid != null)
                redisTemplate.delete(refreshKey(sid));
        } catch (Exception ignored) {}
    }

    public AuthResponse issue(User user) {
        String sid = java.util.UUID.randomUUID().toString();
        String access = jwtTokenProvider.createAccessToken(user, sid);
        String refresh = jwtTokenProvider.createRefreshToken(user, sid);
        redisTemplate.opsForValue().set(refreshKey(sid), refresh, Duration.ofSeconds(jwtTokenProvider.getRefreshExpirationSeconds()));
        return new AuthResponse(access, refresh, jwtTokenProvider.getAccessExpirationSeconds(), UserResponse.from(user));
    }

    private String refreshKey(String sid) { return "auth:session:" + sid; }
}
