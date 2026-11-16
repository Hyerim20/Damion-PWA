package com.damoim.admin.dashboard.dto;

import com.damoim.automation.OperationsRecommendationResponse;

import java.util.List;

public record DashboardResponse(
        int ongoingEvents,
        long totalApplicants,
        long paidCount,
        long unpaidCount,
        double paymentRate,
        long weeklyApplicants,
        long weeklyPaid,
        long weeklyInquiries,
        long monthlyRevenue,
        List<TrendPoint> feeTrend,
        List<CapacityPoint> capacityEvents,
        List<OperationsRecommendationResponse> recommendations
) {
    public record TrendPoint(String label, long amount, long people) {
    }

    public record CapacityPoint(Long eventId, String title, long appliedCount, Integer capacity, int rate) {
    }
}
