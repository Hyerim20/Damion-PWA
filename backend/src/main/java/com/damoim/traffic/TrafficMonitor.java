package com.damoim.traffic;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.Set;
import java.util.concurrent.atomic.AtomicLong;

@Component
public class TrafficMonitor {
    private final AtomicLong requests = new AtomicLong();
    private final AtomicLong errors = new AtomicLong();
    private final AtomicLong millis = new AtomicLong();
    private final AtomicLong rejected = new AtomicLong();
    private volatile String automaticMode = "NORMAL";
    private volatile String demoMode;
    private int healthyWindows;
    private volatile double rps;
    private volatile double average;
    private volatile double errorRate;
    private final double busyRps;

    public TrafficMonitor(@Value("${damoim.traffic.busy-rps:30}") double busyRps) {
        this.busyRps = busyRps;
    }

    public void record(long ms, int status) {
        requests.incrementAndGet();
        millis.addAndGet(ms);
        if (status >= 500) errors.incrementAndGet();
    }

    public void reject() {
        rejected.incrementAndGet();
    }

    public String mode() {
        return demoMode == null ? automaticMode : demoMode;
    }

    public int batch() {
        return switch (mode()) {
            case "CRITICAL" -> 0;
            case "BUSY" -> 2;
            case "RECOVERY" -> 1;
            default -> 10;
        };
    }

    public synchronized void setDemoMode(String requested) {
        String value = requested == null ? "AUTO" : requested.trim().toUpperCase();
        if ("AUTO".equals(value)) {
            demoMode = null;
            return;
        }
        if (!Set.of("BUSY", "CRITICAL").contains(value)) {
            throw new IllegalArgumentException("데모 모드는 AUTO, BUSY, CRITICAL만 사용할 수 있습니다.");
        }
        demoMode = value;
    }

    @Scheduled(fixedRate = 10000)
    public synchronized void evaluate() {
        long n = requests.getAndSet(0);
        long e = errors.getAndSet(0);
        long ms = millis.getAndSet(0);
        rps = n / 10.0;
        average = n == 0 ? 0 : (double) ms / n;
        errorRate = n == 0 ? 0 : (double) e / n;
        String next = classify(n, rps, average, errorRate, busyRps);
        if (!next.equals("NORMAL")) {
            automaticMode = next;
            healthyWindows = 0;
        } else if (!automaticMode.equals("NORMAL")) {
            if (++healthyWindows >= 3) {
                automaticMode = automaticMode.equals("RECOVERY") ? "NORMAL" : "RECOVERY";
                healthyWindows = 0;
            }
        }
    }

    public static String classify(long n, double rps, double avg, double error, double threshold) {
        if (n >= 5 && (avg > 2000 || error >= .1)) return "CRITICAL";
        if (rps > threshold || avg > 500) return "BUSY";
        return "NORMAL";
    }

    public Map<String, Object> snapshot() {
        return Map.of(
                "mode", mode(),
                "automaticMode", automaticMode,
                "demoForced", demoMode != null,
                "requestsPerSecond", rps,
                "averageMs", average,
                "errorRate", errorRate,
                "rejected", rejected.get(),
                "admissionsPerSecond", batch()
        );
    }
}
