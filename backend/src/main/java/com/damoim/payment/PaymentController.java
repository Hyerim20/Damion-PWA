package com.damoim.payment;

import com.damoim.global.api.ApiResponse;
import org.springframework.web.bind.annotation.*;
import org.springframework.beans.factory.annotation.Value;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.util.*;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {
    private final PaymentService service;
    private final PaymentGateway gateway;
    private final String clientKey;

    public PaymentController(PaymentService service, PaymentGateway gateway, @Value("${damoim.toss.client-key:}") String clientKey) {
        this.service = service;
        this.gateway = gateway;
        this.clientKey = clientKey;
    }

    public record Confirm(@NotBlank String orderId, @NotBlank String paymentKey, @Min(1) int amount) {
    }

    @GetMapping("/config")
    public Object config() {
        return ApiResponse.ok(Map.of("enabled", gateway.enabled() && clientKey.startsWith("test_gck_"), "clientKey", clientKey, "mode", "TEST"));
    }

    @PostMapping("/orders/events/{eventId}")
    public Object create(@PathVariable Long eventId) {
        return ApiResponse.ok(service.create(eventId));
    }

    @GetMapping("/orders")
    public Object mine() {
        return ApiResponse.ok(service.mine());
    }

    @GetMapping("/orders/{id}")
    public Object get(@PathVariable String id) {
        return ApiResponse.ok(service.mine(id));
    }

    @PostMapping("/confirm")
    public Object confirm(@Valid @RequestBody Confirm request) {
        return ApiResponse.ok(service.confirm(request.orderId(), request.paymentKey(), request.amount()));
    }

    @GetMapping("/refund-preview/{eventId}")
    public Object preview(@PathVariable Long eventId) {
        return ApiResponse.ok(service.refundPreview(eventId));
    }

    @PostMapping("/orders/{id}/cancel")
    public Object cancel(@PathVariable String id) {
        return ApiResponse.ok(service.cancel(id));
    }
}
