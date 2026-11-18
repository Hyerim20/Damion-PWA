package com.damoim.payment;

import java.time.*;

public final class RefundPolicy {
    private RefundPolicy() {
    }

    public static int amount(int paid, LocalDateTime eventStart, LocalDateTime now) {
        if (eventStart == null) throw new IllegalStateException("행사 시작일이 없어 관리자 확인이 필요합니다.");
        long seconds = Duration.between(now, eventStart).getSeconds();
        int rate = seconds >= 7 * 86400 ? 100 : seconds >= 86400 ? 70 : 0;
        return (int) ((long) paid * rate / 100);
    }
}
