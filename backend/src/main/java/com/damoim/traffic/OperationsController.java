package com.damoim.traffic;

import com.damoim.auth.security.CurrentUser;
import com.damoim.global.api.ApiResponse;
import com.damoim.payment.PaymentOrderRepository;
import com.damoim.outbox.OutboxRepository;
import com.damoim.participation.entity.ParticipationStatus;
import com.damoim.participation.repository.ParticipationRepository;
import com.damoim.automation.ProactiveOperationsService;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
public class OperationsController {
    private final AdmissionQueue queue;
    private final CurrentUser current;
    private final TrafficMonitor monitor;
    private final PaymentOrderRepository orders;
    private final OutboxRepository outbox;
    private final ParticipationRepository participations;
    private final ProactiveOperationsService automation;

    public OperationsController(AdmissionQueue queue, CurrentUser current, TrafficMonitor monitor, PaymentOrderRepository orders, OutboxRepository outbox, ParticipationRepository participations, ProactiveOperationsService automation) {
        this.queue = queue;
        this.current = current;
        this.monitor = monitor;
        this.orders = orders;
        this.outbox = outbox;
        this.participations = participations;
        this.automation = automation;
    }

    @PostMapping("/api/queue/join")
    public Object join() {
        return ApiResponse.ok(queue.join(current.requireUserId()));
    }

    public record DemoModeRequest(String mode) {
    }

    @PostMapping("/api/admin/operations/demo-mode")
    public Object demoMode(@RequestBody DemoModeRequest request) {
        monitor.setDemoMode(request.mode());
        return ApiResponse.ok(monitor.snapshot());
    }

    @GetMapping("/api/admin/operations")
    public Object stats() {
        Map<String, Object> data = new HashMap<>(monitor.snapshot());
        data.put("waiting", queue.waiting());
        data.put("eventWaitlist", participations.countByStatusIn(List.of(ParticipationStatus.WAITING)));
        data.put("paymentRequired", participations.countByStatusIn(List.of(ParticipationStatus.PAYMENT_REQUIRED)));
        data.put("pendingPayments", orders.countByStatus("UNKNOWN") + orders.countByStatus("PROCESSING") + orders.countByStatus("CANCEL_PENDING"));
        data.put("reviewPayments", orders.countByStatus("REVIEW"));
        data.put("outboxPending", outbox.countByStatus("PENDING"));
        data.put("outboxDead", outbox.countByStatus("DEAD"));
        data.put("automationAttention", automation.attentionCount());
        data.put("automationActions", automation.recent());
        return ApiResponse.ok(data);
    }
}
