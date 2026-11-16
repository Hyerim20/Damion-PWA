package com.damoim.global.lock;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.Collections;
import java.util.UUID;
import java.util.function.Supplier;

@Service
public class RedisDistributedLockService {
    private static final DefaultRedisScript<Long> RELEASE_SCRIPT = new DefaultRedisScript<>(
            "if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) else return 0 end", Long.class);
    private final StringRedisTemplate redis;

    public RedisDistributedLockService(StringRedisTemplate redis) {
        this.redis = redis;
    }

    public <T> T execute(String key, Duration ttl, Supplier<T> action) {
        String token = UUID.randomUUID().toString();
        Boolean locked = redis.opsForValue().setIfAbsent(key, token, ttl);
        if (!Boolean.TRUE.equals(locked)) throw new IllegalStateException("현재 신청 요청이 몰리고 있습니다. 잠시 후 다시 시도해 주세요.");
        try {
            return action.get();
        } finally {
            redis.execute(RELEASE_SCRIPT, Collections.singletonList(key), token);
        }
    }
}
