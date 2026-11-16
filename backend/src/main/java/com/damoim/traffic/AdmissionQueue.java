package com.damoim.traffic;

import org.springframework.stereotype.Service;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.scheduling.annotation.Scheduled;

import java.util.*;

@Service
public class AdmissionQueue {
    private final StringRedisTemplate redis;
    private final TrafficMonitor monitor;
    private static final String WAIT = "admission:wait", LIVE = "admission:live", SEEN = "admission:seen";

    public AdmissionQueue(StringRedisTemplate redis, TrafficMonitor monitor) {
        this.redis = redis;
        this.monitor = monitor;
    }

    private static final DefaultRedisScript<Long> JOIN = new DefaultRedisScript<>("local n=tonumber(ARGV[2]); redis.call('ZREMRANGEBYSCORE',KEYS[2],'-inf',n); if redis.call('ZSCORE',KEYS[2],ARGV[1]) then return 0 end; if not redis.call('ZSCORE',KEYS[1],ARGV[1]) then redis.call('ZADD',KEYS[1],redis.call('INCR',KEYS[4]),ARGV[1]) end; redis.call('ZADD',KEYS[3],n,ARGV[1]); return redis.call('ZRANK',KEYS[1],ARGV[1])+1", Long.class);
    private static final DefaultRedisScript<Long> PROMOTE = new DefaultRedisScript<>("local n=tonumber(ARGV[1]); redis.call('ZREMRANGEBYSCORE',KEYS[2],'-inf',n); local stale=redis.call('ZRANGEBYSCORE',KEYS[3],'-inf',n-30000); for _,u in ipairs(stale) do redis.call('ZREM',KEYS[1],u); redis.call('ZREM',KEYS[3],u) end; local size=tonumber(ARGV[2]); if size<=0 then return 0 end; local slots=math.min(size,math.max(0,100-redis.call('ZCARD',KEYS[2]))); if slots<=0 then return 0 end; local users=redis.call('ZRANGE',KEYS[1],0,slots-1); for _,u in ipairs(users) do redis.call('ZREM',KEYS[1],u);redis.call('ZREM',KEYS[3],u);redis.call('ZADD',KEYS[2],n+120000,u) end;return #users", Long.class);

    public Map<String, Object> join(Long uid) {
        long now = System.currentTimeMillis();
        if ("NORMAL".equals(monitor.mode())) {
            redis.opsForZSet().add(LIVE, uid.toString(), now + 120000);
            return Map.of("admitted", true, "position", 0, "mode", monitor.mode(), "retryAfterSeconds", 0);
        }
        long position = redis.execute(JOIN, List.of(WAIT, LIVE, SEEN, "admission:seq"), uid.toString(), String.valueOf(now));
        return Map.of("admitted", position == 0, "position", position, "mode", monitor.mode(), "retryAfterSeconds", 3);
    }

    public boolean admitted(Long uid) {
        Double until = redis.opsForZSet().score(LIVE, uid.toString());
        return until != null && until > System.currentTimeMillis();
    }

    @Scheduled(fixedDelay = 1000)
    public void promote() {
        try {
            redis.execute(PROMOTE, List.of(WAIT, LIVE, SEEN), String.valueOf(System.currentTimeMillis()), String.valueOf(monitor.batch()));
        } catch (Exception ignored) {/* Admission fails closed if Redis is unavailable. */}
    }

    public long waiting() {
        Long n = redis.opsForZSet().zCard(WAIT);
        return n == null ? 0 : n;
    }
}
