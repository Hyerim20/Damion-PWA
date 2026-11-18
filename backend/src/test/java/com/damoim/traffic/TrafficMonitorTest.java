package com.damoim.traffic;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class TrafficMonitorTest {
    @Test
    void overloadAndRecoveryHysteresis() {
        var monitor = new TrafficMonitor(30);
        for (int i = 0; i < 10; i++) monitor.record(3000, 500);
        monitor.evaluate();
        assertEquals("CRITICAL", monitor.mode());
        assertEquals(0, monitor.batch());
        monitor.evaluate();
        monitor.evaluate();
        assertEquals("CRITICAL", monitor.mode());
        monitor.evaluate();
        assertEquals("RECOVERY", monitor.mode());
        monitor.evaluate();
        monitor.evaluate();
        monitor.evaluate();
        assertEquals("NORMAL", monitor.mode());
    }

    @Test
    void busyRequestRate() {
        assertEquals("BUSY", TrafficMonitor.classify(400, 40, 10, 0, 30));
    }
}
