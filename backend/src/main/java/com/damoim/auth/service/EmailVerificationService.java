package com.damoim.auth.service;

import com.damoim.auth.dto.SendEmailCodeResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Duration;

@Service
public class EmailVerificationService {
    private static final Duration CODE_TTL = Duration.ofMinutes(5);
    private static final Duration VERIFIED_TTL = Duration.ofMinutes(30);
    private final SecureRandom random = new SecureRandom();
    private final StringRedisTemplate redisTemplate;
    private final boolean devMode;

    public EmailVerificationService(StringRedisTemplate redisTemplate,
                                    @Value("${damoim.email.dev-mode:true}") boolean devMode) {
        this.redisTemplate = redisTemplate;
        this.devMode = devMode;
    }

    public SendEmailCodeResponse sendCode(String email) {
        String code = String.format("%06d", random.nextInt(1_000_000));
        redisTemplate.opsForValue().set(codeKey(email), code, CODE_TTL);
        // SMTP 연결 전 개발 단계에서는 콘솔과 응답 devCode로 확인합니다.
        System.out.printf("[DAMOIM DEV EMAIL] %s verification code: %s%n", email, code);
        return new SendEmailCodeResponse("인증번호를 발급했습니다.", (int) CODE_TTL.toSeconds(), devMode ? code : null);
    }

    public void verify(String email, String code) {
        String saved = redisTemplate.opsForValue().get(codeKey(email));
        if (saved == null || !saved.equals(code)) throw new IllegalArgumentException("인증번호가 올바르지 않거나 만료되었습니다.");
        redisTemplate.delete(codeKey(email));
        redisTemplate.opsForValue().set(verifiedKey(email), "true", VERIFIED_TTL);
    }

    public void requireVerified(String email) {
        if (!"true".equals(redisTemplate.opsForValue().get(verifiedKey(email)))) {
            throw new IllegalStateException("이메일 인증이 필요합니다.");
        }
    }

    private String codeKey(String email) { return "auth:email:code:" + email.toLowerCase(); }
    private String verifiedKey(String email) { return "auth:email:verified:" + email.toLowerCase(); }
}
