package com.damoim.auth.kakao;

import com.damoim.auth.service.AuthService;
import com.damoim.user.repository.UserRepository;
import com.damoim.user.entity.*;
import com.damoim.global.api.ApiResponse;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseCookie;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.transaction.support.TransactionTemplate;

import java.net.*;
import java.net.http.*;
import java.time.Duration;
import java.util.*;

@RestController
@RequestMapping("/api/auth")
public class KakaoController {
    private final String clientId, secret, javascriptKey, base;
    private final boolean demoAccounts;
    private final StringRedisTemplate redis;
    private final UserRepository users;
    private final AuthService auth;
    private final TransactionTemplate tx;
    private final ObjectMapper mapper;
    private final HttpClient client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build();

    public KakaoController(@Value("${damoim.kakao.client-id:}") String clientId, @Value("${damoim.kakao.client-secret:}") String secret, @Value("${damoim.kakao.javascript-key:}") String javascriptKey, @Value("${damoim.public-base-url:http://localhost:8090}") String base, @Value("${damoim.demo-accounts:true}") boolean demoAccounts, StringRedisTemplate redis, UserRepository users, AuthService auth, TransactionTemplate tx, ObjectMapper mapper) {
        this.clientId = clientId;
        this.secret = secret;
        this.javascriptKey = javascriptKey;
        this.base = base;
        this.demoAccounts = demoAccounts;
        this.redis = redis;
        this.users = users;
        this.auth = auth;
        this.tx = tx;
        this.mapper = mapper;
    }

    private boolean enabled() {
        return !clientId.isBlank() && !secret.isBlank();
    }

    private String enc(String s) {
        return URLEncoder.encode(s, java.nio.charset.StandardCharsets.UTF_8);
    }

    private String cookie(HttpServletRequest request) {
        if (request.getCookies() != null)
            for (var c : request.getCookies()) if (c.getName().equals("damoim-oauth")) return c.getValue();
        return "";
    }

    private String callbackBase(HttpServletRequest request) {
        String host = request.getHeader("X-Forwarded-Host");
        if (host == null || host.isBlank()) host = request.getHeader("Host");
        if (host != null && (host.equalsIgnoreCase("localhost:8091") || host.equalsIgnoreCase("127.0.0.1:8091")))
            return "http://localhost:8091";
        return base;
    }

    private record LoginPreparation(String state, String redirectUri) {
    }

    private LoginPreparation prepare(HttpServletRequest request, HttpServletResponse response) {
        String origin = callbackBase(request), state = UUID.randomUUID().toString(), binding = UUID.randomUUID().toString();
        redis.opsForValue().set("oauth:state:" + state, binding, Duration.ofMinutes(5));
        response.addHeader("Set-Cookie", ResponseCookie.from("damoim-oauth", binding).path("/api/auth/kakao").httpOnly(true).secure(origin.startsWith("https:")).sameSite("Lax").maxAge(300).build().toString());
        return new LoginPreparation(state, origin + "/api/auth/kakao/callback");
    }

    @GetMapping("/providers")
    public Object providers() {
        return ApiResponse.ok(Map.of("kakao", enabled(), "kakaoTalk", enabled() && !javascriptKey.isBlank(), "javascriptKey", javascriptKey, "demoAccounts", demoAccounts));
    }

    @PostMapping("/kakao/prepare")
    public Object prepareSimpleLogin(HttpServletRequest request, HttpServletResponse response) {
        if (!enabled() || javascriptKey.isBlank()) throw new IllegalStateException("카카오 JavaScript 키 설정이 필요합니다.");
        return ApiResponse.ok(prepare(request, response));
    }

    @GetMapping("/kakao/start")
    public void start(HttpServletRequest request, HttpServletResponse response) throws Exception {
        if (!enabled()) throw new IllegalStateException("카카오 키 설정이 필요합니다.");
        var login = prepare(request, response);
        response.sendRedirect("https://kauth.kakao.com/oauth/authorize?response_type=code&client_id=" + enc(clientId) + "&redirect_uri=" + enc(login.redirectUri()) + "&state=" + enc(login.state()) + "&prompt=login");
    }

    @GetMapping("/kakao/callback")
    public void callback(@RequestParam(required = false) String code, @RequestParam(required = false) String state, HttpServletRequest request, HttpServletResponse response) throws Exception {
        String origin = callbackBase(request);
        String binding = state == null ? null : redis.opsForValue().getAndDelete("oauth:state:" + state);
        if (binding == null || !binding.equals(cookie(request)) || code == null) {
            response.sendRedirect(origin + "/login?oauthError=1");
            return;
        }
        try {
            String body = "grant_type=authorization_code&client_id=" + enc(clientId) + "&client_secret=" + enc(secret) + "&redirect_uri=" + enc(origin + "/api/auth/kakao/callback") + "&code=" + enc(code);
            var tokenResponse = client.send(HttpRequest.newBuilder(URI.create("https://kauth.kakao.com/oauth/token")).timeout(Duration.ofSeconds(10)).header("Content-Type", "application/x-www-form-urlencoded").POST(HttpRequest.BodyPublishers.ofString(body)).build(), HttpResponse.BodyHandlers.ofString());
            if (tokenResponse.statusCode() != 200) throw new IllegalStateException("카카오 인증 실패");
            String token = mapper.readTree(tokenResponse.body()).path("access_token").asText();
            var userResponse = client.send(HttpRequest.newBuilder(URI.create("https://kapi.kakao.com/v2/user/me")).timeout(Duration.ofSeconds(10)).header("Authorization", "Bearer " + token).GET().build(), HttpResponse.BodyHandlers.ofString());
            if (userResponse.statusCode() != 200) throw new IllegalStateException("카카오 사용자 조회 실패");
            var profile = mapper.readTree(userResponse.body());
            String socialId = profile.path("id").asText();
            if (!socialId.matches("[0-9]+")) throw new IllegalStateException("카카오 식별자 오류");
            var account = profile.path("kakao_account");
            String realName = account.path("name").asText("").trim();
            String nickname = account.path("profile").path("nickname").asText("").trim();
            String kakaoName = !realName.isBlank() ? realName : (!nickname.isBlank() ? nickname : "카카오 사용자");
            String kakaoEmail = account.path("is_email_valid").asBoolean(false) && account.path("is_email_verified").asBoolean(false) ? account.path("email").asText("").trim().toLowerCase() : "";
            Long uid = tx.execute(t -> {
                var existing = users.findBySocialTypeAndSocialId(SocialType.KAKAO, socialId);
                if (existing.isPresent()) {
                    var user = existing.get();
                    String availableName = !realName.isBlank() ? realName : (!user.isIdentityVerified() ? nickname : "");
                    if (!availableName.isBlank())
                        user.updateProfile(availableName, user.getPhone(), user.getMajor(), user.getGrade());
                    return user.getId();
                }
                String suffix = UUID.randomUUID().toString().substring(0, 8);
                String fallbackEmail = "kakao-" + socialId + "@social.invalid";
                String loginEmail = !kakaoEmail.isBlank() && !users.existsByEmail(kakaoEmail)
                        ? kakaoEmail
                        : (!users.existsByEmail(fallbackEmail) ? fallbackEmail : "kakao-" + socialId + "-" + suffix + "@social.invalid");
                String fallbackStudentId = "kakao:" + socialId;
                String provisionalStudentId = !users.existsByStudentId(fallbackStudentId)
                        ? fallbackStudentId
                        : fallbackStudentId + ":" + suffix;
                User u = new User(loginEmail, null, kakaoName, provisionalStudentId, "", "", "", UserRole.STUDENT, false, false);
                u.linkKakao(socialId);
                return users.save(u).getId();
            });
            String ticket = UUID.randomUUID().toString();
            redis.opsForValue().set("oauth:ticket:" + ticket, uid + ":" + binding, Duration.ofSeconds(60));
            response.sendRedirect(origin + "/auth/kakao/callback#ticket=" + ticket);
        } catch (Exception e) {
            response.sendRedirect(origin + "/login?oauthError=1");
        }
    }

    public record Exchange(String ticket) {
    }

    @PostMapping("/kakao/exchange")
    public Object exchange(@RequestBody Exchange body, HttpServletRequest request, HttpServletResponse response) {
        String saved = redis.opsForValue().getAndDelete("oauth:ticket:" + body.ticket());
        if (saved == null || !saved.endsWith(":" + cookie(request)))
            throw new IllegalArgumentException("로그인 요청이 만료되었습니다.");
        Long uid = Long.valueOf(saved.substring(0, saved.indexOf(':')));
        response.addHeader("Set-Cookie", ResponseCookie.from("damoim-oauth", "").path("/api/auth/kakao").httpOnly(true).sameSite("Lax").maxAge(0).build().toString());
        return ApiResponse.ok(auth.issue(users.findById(uid).orElseThrow()));
    }
}
