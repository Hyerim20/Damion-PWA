package com.damoim.traffic;

import jakarta.servlet.*;
import jakarta.servlet.http.*;

import java.io.IOException;
import java.util.List;

import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.security.core.context.SecurityContextHolder;

@Component
public class TrafficGate extends OncePerRequestFilter {
    private final StringRedisTemplate redis;
    private final AdmissionQueue queue;
    private final TrafficMonitor monitor;
    private static final DefaultRedisScript<Long> LIMIT = new DefaultRedisScript<>("local n=redis.call('INCR',KEYS[1]);if n==1 then redis.call('EXPIRE',KEYS[1],10) end; return n", Long.class);

    public TrafficGate(StringRedisTemplate redis, AdmissionQueue queue, TrafficMonitor monitor) {
        this.redis = redis;
        this.queue = queue;
        this.monitor = monitor;
    }

    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain) throws IOException, ServletException {
        String path = req.getRequestURI();
        if (!path.startsWith("/api/") || path.contains("stream") || path.equals("/api/health")) {
            chain.doFilter(req, res);
            return;
        }
        long start = System.nanoTime();
        try {
            var auth = SecurityContextHolder.getContext().getAuthentication();
            Long uid = null;
            if (auth != null && auth.getPrincipal() instanceof Long value) uid = value;
            if (!req.getMethod().equals("GET")) {
                try {
                    long count = redis.execute(LIMIT, List.of("rate:" + (uid == null ? "ip:" + req.getRemoteAddr() : "user:" + uid)));
                    if (count > 30) {
                        deny(res, 429, "요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.");
                        return;
                    }
                    boolean entry = path.matches("/api/participations/events/[0-9]+") || path.matches("/api/payments/orders/events/[0-9]+");
                    if (entry && uid != null && !queue.admitted(uid)) {
                        deny(res, 429, "신청 대기열을 통과해 주세요.");
                        return;
                    }
                } catch (Exception e) {
                    deny(res, 503, "현재 신청을 안전하게 처리할 수 없습니다. 잠시 후 다시 시도해 주세요.");
                    return;
                }
            }
            chain.doFilter(req, res);
        } finally {
            monitor.record((System.nanoTime() - start) / 1_000_000, res.getStatus());
        }
    }

    private void deny(HttpServletResponse res, int code, String message) throws IOException {
        monitor.reject();
        res.setStatus(code);
        res.setHeader("Retry-After", "3");
        res.setContentType("application/json;charset=UTF-8");
        res.getWriter().write("{\"success\":false,\"message\":\"" + message + "\",\"data\":null}");
    }
}
