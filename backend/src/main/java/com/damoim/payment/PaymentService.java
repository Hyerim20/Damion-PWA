package com.damoim.payment;

import com.damoim.auth.security.CurrentUser;
import com.damoim.event.entity.*;
import com.damoim.event.repository.EventRepository;
import com.damoim.participation.entity.*;
import com.damoim.participation.repository.ParticipationRepository;
import com.damoim.participation.service.WaitlistService;
import com.damoim.user.repository.UserRepository;
import com.damoim.outbox.OutboxService;
import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.context.ApplicationEventPublisher;
import com.damoim.sync.event.*;

import java.time.*;
import java.util.*;

@Service
public class PaymentService {
    private final PaymentOrderRepository orders;
    private final EventRepository events;
    private final ParticipationRepository parts;
    private final UserRepository users;
    private final CurrentUser current;
    private final TransactionTemplate tx;
    private final PaymentGateway gateway;
    private final OutboxService outbox;
    private final WaitlistService waitlist;
    private final ApplicationEventPublisher publisher;

    public PaymentService(PaymentOrderRepository orders, EventRepository events, ParticipationRepository parts, UserRepository users, CurrentUser current, TransactionTemplate tx, PaymentGateway gateway, OutboxService outbox, WaitlistService waitlist, ApplicationEventPublisher publisher) {
        this.orders = orders;
        this.events = events;
        this.parts = parts;
        this.users = users;
        this.current = current;
        this.tx = tx;
        this.gateway = gateway;
        this.outbox = outbox;
        this.waitlist = waitlist;
        this.publisher = publisher;
    }

    public PaymentOrder create(Long eventId) {
        if (!gateway.enabled()) throw new IllegalStateException("토스 테스트 키를 설정한 뒤 결제를 이용할 수 있습니다.");
        Long uid = current.requireUserId();
        return tx.execute(t -> {
            Event e = events.lock(eventId).orElseThrow();
            var u = users.findById(uid).orElseThrow();
            LocalDateTime now = LocalDateTime.now();
            var existing = orders.findByActiveKey(uid + ":" + eventId);
            if (existing.isPresent()) {
                var p = orders.lock(existing.get().id).orElseThrow();
                if (p.status.equals("READY") && now.isAfter(p.expiresAt)) {
                    p.status = "EXPIRED";
                    p.activeKey = null;
                    orders.saveAndFlush(p);
                } else return p;
            }
            if (!u.isIdentityVerified() || (e.isRequireFeePaid() && !u.isFeePaid()))
                throw new IllegalStateException("참여 자격을 확인해 주세요.");
            if (e.getStatus() == EventStatus.CLOSED || (e.getApplyStartAt() != null && now.isBefore(e.getApplyStartAt())) || (e.getApplyEndAt() != null && now.isAfter(e.getApplyEndAt())))
                throw new IllegalStateException("신청 기간이 아닙니다.");
            var participation = parts.findByUserIdAndEventId(uid, eventId).orElseThrow(() -> new IllegalStateException("신청 정보 확인 단계부터 진행해 주세요."));
            if (participation.getStatus() != ParticipationStatus.PAYMENT_REQUIRED)
                throw new IllegalStateException(participation.getStatus() == ParticipationStatus.WAITING ? "현재 대기 순번입니다. 자리 배정 알림을 기다려 주세요." : "결제가 필요한 신청 상태가 아닙니다.");
            if (participation.getPaymentDeadline() != null && now.isAfter(participation.getPaymentDeadline()))
                throw new IllegalStateException("자리 확보 시간이 지났습니다. 다시 확인해 주세요.");
            int amount = u.isFeePaid() ? e.getPaidPrice() : e.getUnpaidPrice();
            if (amount <= 0) throw new IllegalStateException("무료 이벤트는 신청 버튼을 이용해 주세요.");
            if (amount != participation.getAmount())
                throw new IllegalStateException("신청 당시 금액과 현재 결제 금액이 다릅니다. 관리자에게 문의해 주세요.");
            var order = new PaymentOrder(uid, eventId, amount);
            order.alignExpiry(participation.getPaymentDeadline());
            return orders.save(order);
        });
    }

    public PaymentOrder mine(String id) {
        var p = orders.findById(id).orElseThrow();
        if (!p.userId.equals(current.requireUserId())) throw new IllegalStateException("주문 접근 권한이 없습니다.");
        return p;
    }

    public List<PaymentOrder> mine() {
        return orders.findByUserIdOrderByCreatedAtDesc(current.requireUserId());
    }

    public PaymentOrder confirm(String id, String key, int amount) {
        var owned = mine(id);
        Boolean claimed = tx.execute(t -> {
            var p = orders.lock(id).orElseThrow();
            if (amount != p.amount || key == null || !key.matches("[a-zA-Z0-9_-]{1,200}"))
                throw new IllegalArgumentException("주문 금액 또는 결제 정보가 잘못되었습니다.");
            if (p.status.equals("DONE")) return false;
            if (!p.status.equals("READY")) return false;
            if (LocalDateTime.now().isAfter(p.expiresAt))
                throw new IllegalStateException("자리 확보 시간이 지났습니다. 다시 신청해 주세요.");
            p.paymentKey = key;
            p.status = "PROCESSING";
            p.nextAttemptAt = LocalDateTime.now().plusSeconds(30);
            return true;
        });
        if (Boolean.TRUE.equals(claimed)) {
            try {
                settle(id, gateway.confirm(id, key, amount));
            } catch (Exception e) {
                uncertain(id);
            }
        }
        return mine(id);
    }

    private void uncertain(String id) {
        tx.executeWithoutResult(t -> {
            var p = orders.lock(id).orElseThrow();
            if (p.status.equals("PROCESSING")) p.status = "UNKNOWN";
            p.message = "결제 결과를 조회하고 있습니다. 중복 결제를 시도하지 마세요.";
            p.nextAttemptAt = LocalDateTime.now().plusSeconds(15);
        });
    }

    private void settle(String id, JsonNode remote) {
        tx.executeWithoutResult(t -> {
            var p = orders.lock(id).orElseThrow();
            if (!id.equals(remote.path("orderId").asText()) || p.amount != remote.path("totalAmount").asInt(-1) || !Objects.equals(p.paymentKey, remote.path("paymentKey").asText()))
                throw new IllegalStateException("결제 조회 결과 불일치");
            String state = remote.path("status").asText();
            if (p.status.equals("CANCEL_PENDING")) {
                if ((state.equals("CANCELED") || state.equals("PARTIAL_CANCELED")) && remote.path("balanceAmount").asInt(-1) == p.amount - p.refundAmount) {
                    p.status = "CANCELLED";
                    var participation = parts.findByUserIdAndEventId(p.userId, p.eventId).orElseThrow();
                    participation.cancel(p.refundAmount);
                    outbox.add(p.userId, "신청 취소 완료", p.refundAmount + "원 환불이 확인되었습니다.", "/mypage/cancellations");
                    waitlist.promoteNext(participation.getEvent());
                }
                return;
            }
            if (List.of("DONE", "CANCELLED", "EXPIRED", "FAILED").contains(p.status)) return;
            if (state.equals("DONE")) {
                var user = users.findById(p.userId).orElseThrow();
                var event = events.findById(p.eventId).orElseThrow();
                var existing = parts.findByUserIdAndEventId(p.userId, p.eventId);
                if (existing.isPresent() && existing.get().getStatus() == ParticipationStatus.PAYMENT_REQUIRED)
                    existing.get().markPaid();
                else if (existing.isPresent()) throw new IllegalStateException("참가 내역 충돌: 관리자 확인 필요");
                else parts.save(new Participation(user, event, ParticipationStatus.PAID, p.amount));
                p.status = "DONE";
                p.message = null;
                outbox.add(p.userId, event.getTitle() + " 신청 완료", "결제 승인과 참가 확정이 완료되었습니다.", "/mypage/applications");
                publisher.publishEvent(PublicDataChangedEvent.of(SyncDomain.EVENT, "PAYMENT_DONE", p.eventId));
                publisher.publishEvent(AdminDataChangedEvent.of(SyncDomain.PARTICIPATION, "PAYMENT_DONE", p.eventId));
                publisher.publishEvent(AdminDataChangedEvent.of(SyncDomain.DASHBOARD, "PAYMENT_DONE", p.eventId));
            } else if (state.equals("ABORTED") || state.equals("EXPIRED")) {
                p.status = "FAILED";
                p.activeKey = null;
                p.message = "결제가 완료되지 않았습니다.";
            }
        });
    }

    public Map<String, Object> refundPreview(Long eventId) {
        var p = parts.findByUserIdAndEventId(current.requireUserId(), eventId).orElseThrow();
        var e = events.findById(eventId).orElseThrow();
        boolean paid = p.getStatus() == ParticipationStatus.PAID;
        int refund = paid ? RefundPolicy.amount(p.getAmount(), e.getStartAt(), LocalDateTime.now()) : 0;
        return Map.of("eventId", eventId, "title", e.getTitle(), "paidAmount", paid ? p.getAmount() : 0, "refundAmount", refund, "policy", paid ? "행사 7일 전까지 100%, 1일 전까지 70%, 이후 0% (프로젝트 기본 정책)" : "아직 결제되지 않아 취소 시 환불 금액이 없습니다.");
    }

    public PaymentOrder cancel(String id) {
        mine(id);
        Boolean claim = tx.execute(t -> {
            var p = orders.lock(id).orElseThrow();
            if (p.status.equals("CANCELLED") || p.status.equals("CANCEL_PENDING")) return false;
            if (!p.status.equals("DONE")) throw new IllegalStateException("결제 완료 주문만 취소할 수 있습니다.");
            p.refundAmount = RefundPolicy.amount(p.amount, events.findById(p.eventId).orElseThrow().getStartAt(), LocalDateTime.now());
            if (p.refundAmount == 0) throw new IllegalStateException("자동 환불 가능 기간이 지났습니다. 학생회에 문의해 주세요.");
            p.status = "CANCEL_PENDING";
            p.attempts = 0;
            p.nextAttemptAt = LocalDateTime.now().plusSeconds(30);
            return true;
        });
        var p = orders.findById(id).orElseThrow();
        if (Boolean.TRUE.equals(claim)) {
            try {
                settle(id, gateway.cancel(id, p.paymentKey, p.refundAmount));
            } catch (Exception e) {
                uncertain(id);
            }
        }
        return mine(id);
    }

    @Scheduled(fixedDelay = 10000)
    public void reconcile() {
        for (var item : orders.findTop20ByStatusInAndNextAttemptAtBeforeOrderByNextAttemptAtAsc(List.of("READY", "PROCESSING", "UNKNOWN", "CANCEL_PENDING"), LocalDateTime.now())) {
            Boolean claim = tx.execute(t -> {
                var p = orders.lock(item.id).orElseThrow();
                var now = LocalDateTime.now();
                if (p.nextAttemptAt.isAfter(now)) return false;
                if (p.status.equals("READY")) {
                    if (now.isAfter(p.expiresAt)) {
                        p.status = "EXPIRED";
                        p.activeKey = null;
                    }
                    p.nextAttemptAt = now.plusSeconds(30);
                    return false;
                }
                if (!List.of("PROCESSING", "UNKNOWN", "CANCEL_PENDING").contains(p.status)) return false;
                if (p.attempts >= 12) {
                    p.status = "REVIEW";
                    p.message = "자동 확인 한도를 넘어 관리자 확인이 필요합니다.";
                    return false;
                }
                p.attempts++;
                p.nextAttemptAt = now.plusSeconds(Math.min(300, 15L << Math.min(p.attempts, 4)));
                return true;
            });
            if (Boolean.TRUE.equals(claim)) try {
                var p = orders.findById(item.id).orElseThrow();
                var remote = gateway.lookup(p.id);
                settle(p.id, remote);
                if (p.status.equals("CANCEL_PENDING") && remote.path("status").asText().equals("DONE"))
                    settle(p.id, gateway.cancel(p.id, p.paymentKey, p.refundAmount));
            } catch (Exception ignored) {/* Durable order remains pending; bounded backoff above. */}
        }
    }
}
