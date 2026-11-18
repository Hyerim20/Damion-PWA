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
    private final org.springframework.beans.factory.ObjectProvider<org.springframework.mail.javamail.JavaMailSender> sender;
    private final String from;

    private jakarta.servlet.http.HttpServletRequest request() {
        return ((org.springframework.web.context.request.ServletRequestAttributes) org.springframework.web.context.request.RequestContextHolder.currentRequestAttributes()).getRequest();
    }

    public EmailVerificationService(StringRedisTemplate redisTemplate,
                                    @Value("${damoim.email.dev-mode:true}") boolean devMode, org.springframework.beans.factory.ObjectProvider<org.springframework.mail.javamail.JavaMailSender> sender, @Value("${damoim.email.from:no-reply@example.invalid}") String from) {
        this.redisTemplate = redisTemplate;
        this.devMode = devMode;
        this.sender = sender;
        this.from = from;
    }

    public SendEmailCodeResponse sendCode(String email) {
        email = email.trim().toLowerCase();
        if (!email.endsWith("@seoultech.ac.kr")) throw new IllegalArgumentException("학교 이메일을 입력해 주세요.");
        if (!devMode && sender.getIfAvailable() == null) throw new IllegalStateException("이메일 발송 설정이 필요합니다.");
        Boolean allowed = redisTemplate.opsForValue().setIfAbsent("auth:email:cooldown:" + email, "1", Duration.ofSeconds(60));
        if (!Boolean.TRUE.equals(allowed)) throw new IllegalStateException("인증번호는 1분에 한 번만 요청할 수 있습니다.");
        String code = String.format("%06d", random.nextInt(1_000_000));
        redisTemplate.opsForValue().set(codeKey(email), code, CODE_TTL);
        // SMTP 연결 전 개발 단계에서는 콘솔과 응답 devCode로 확인합니다.
        if (!devMode) {
            var message = new org.springframework.mail.SimpleMailMessage();
            message.setFrom(from);
            message.setTo(email);
            message.setSubject("다모임 이메일 인증");
            message.setText("인증번호: " + code + " (5분 유효)");
            sender.getObject().send(message);
        }
        return new SendEmailCodeResponse("인증번호를 발급했습니다.", (int) CODE_TTL.toSeconds(), devMode ? code : null);
    }

    public void verify(String email, String code) {
        email = email.trim().toLowerCase();
        Long attempts = redisTemplate.opsForValue().increment("auth:email:attempts:" + email.toLowerCase());
        redisTemplate.expire("auth:email:attempts:" + email.toLowerCase(), Duration.ofMinutes(5));
        if (attempts != null && attempts > 5) throw new IllegalStateException("인증 시도 횟수를 초과했습니다. 5분 후 다시 시도해 주세요.");
        String saved = redisTemplate.opsForValue().get(codeKey(email));
        if (saved == null || !saved.equals(code)) throw new IllegalArgumentException("인증번호가 올바르지 않거나 만료되었습니다.");
        redisTemplate.delete(codeKey(email));
        redisTemplate.delete("auth:email:attempts:" + email);
        String ticket = java.util.UUID.randomUUID().toString();
        redisTemplate.opsForValue().set(verifiedKey(ticket), email.toLowerCase(), VERIFIED_TTL);
        var response = ((org.springframework.web.context.request.ServletRequestAttributes) org.springframework.web.context.request.RequestContextHolder.currentRequestAttributes()).getResponse();
        response.addHeader("Set-Cookie", org.springframework.http.ResponseCookie.from("damoim-email-proof", ticket).httpOnly(true).sameSite("Strict").secure(request().isSecure()).path("/api").maxAge(1800).build().toString());
    }

    public void requireVerified(String email) {
        String ticket = null;
        if (request().getCookies() != null) for (var cookie : request().getCookies())
            if (cookie.getName().equals("damoim-email-proof")) ticket = cookie.getValue();
        if (ticket == null || !email.toLowerCase().equals(redisTemplate.opsForValue().getAndDelete(verifiedKey(ticket))))
            throw new IllegalStateException("이메일 인증이 필요합니다.");
    }

    private String codeKey(String email) {
        return "auth:email:code:" + email.toLowerCase();
    }

    private String verifiedKey(String email) {
        return "auth:email:verified:" + email.toLowerCase();
    }
}
