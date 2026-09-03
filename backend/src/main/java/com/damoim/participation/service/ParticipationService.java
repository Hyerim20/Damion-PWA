package com.damoim.participation.service;

import com.damoim.auth.security.CurrentUser;
import com.damoim.event.entity.Event;
import com.damoim.event.entity.EventStatus;
import com.damoim.event.repository.EventRepository;
import com.damoim.global.lock.RedisDistributedLockService;
import com.damoim.notification.entity.NotificationType;
import com.damoim.notification.service.NotificationService;
import com.damoim.participation.dto.ParticipationResponse;
import com.damoim.participation.entity.Participation;
import com.damoim.participation.entity.ParticipationStatus;
import com.damoim.participation.repository.ParticipationRepository;
import com.damoim.sync.event.AdminDataChangedEvent;
import com.damoim.sync.event.PublicDataChangedEvent;
import com.damoim.sync.event.SyncDomain;
import com.damoim.user.entity.User;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class ParticipationService {
    private static final List<ParticipationStatus> ACTIVE = List.of(ParticipationStatus.APPLIED, ParticipationStatus.PAID);
    private final ParticipationRepository repository;
    private final EventRepository eventRepository;
    private final CurrentUser currentUser;
    private final NotificationService notificationService;
    private final RedisDistributedLockService lockService;
    private final TransactionTemplate transactionTemplate;
    private final ApplicationEventPublisher eventPublisher;

    public ParticipationService(ParticipationRepository repository, EventRepository eventRepository, CurrentUser currentUser,
                                NotificationService notificationService, RedisDistributedLockService lockService,
                                TransactionTemplate transactionTemplate, ApplicationEventPublisher eventPublisher) {
        this.repository=repository;
        this.eventRepository=eventRepository;
        this.currentUser=currentUser;
        this.notificationService=notificationService;
        this.lockService=lockService;
        this.transactionTemplate=transactionTemplate;
        this.eventPublisher=eventPublisher;
    }

    @Transactional(readOnly = true)
    public List<ParticipationResponse> mine(){
        return repository.findByUserIdOrderByAppliedAtDesc(currentUser.requireUserId()).stream().map(ParticipationResponse::from).toList();
    }

    public ParticipationResponse apply(Long eventId, Integer requestedAmount){
        return lockService.execute("lock:event:"+eventId+":apply", Duration.ofSeconds(5), () ->
            transactionTemplate.execute(status -> doApply(eventId, requestedAmount)));
    }

    private ParticipationResponse doApply(Long eventId, Integer requestedAmount){
        User user=currentUser.requireUser();
        Event event=eventRepository.findById(eventId).orElseThrow(()->new IllegalArgumentException("이벤트를 찾을 수 없습니다."));
        if(!user.isIdentityVerified())throw new IllegalStateException("인증 완료 사용자만 이벤트를 신청할 수 있습니다.");
        if(event.isRequireFeePaid()&&!user.isFeePaid())throw new IllegalStateException("학생회비 납부자만 신청할 수 있는 이벤트입니다.");
        if(event.getStatus()==EventStatus.CLOSED)throw new IllegalStateException("마감된 이벤트입니다.");
        LocalDateTime now=LocalDateTime.now();
        if(event.getApplyStartAt()!=null&&now.isBefore(event.getApplyStartAt()))throw new IllegalStateException("아직 신청 기간이 아닙니다.");
        if(event.getApplyEndAt()!=null&&now.isAfter(event.getApplyEndAt()))throw new IllegalStateException("신청 기간이 종료되었습니다.");
        var existing=repository.findByUserIdAndEventId(user.getId(),eventId);
        if(existing.isPresent()&&ACTIVE.contains(existing.get().getStatus()))throw new IllegalStateException("이미 신청한 이벤트입니다.");
        if(existing.isPresent()&&existing.get().getStatus()==ParticipationStatus.CANCELLED)throw new IllegalStateException("취소한 이벤트의 재신청은 다음 단계에서 지원합니다.");
        if(event.getCapacity()!=null&&repository.countActiveByEvent(eventId,ACTIVE)>=event.getCapacity())throw new IllegalStateException("이벤트 정원이 마감되었습니다.");
        int expectedAmount=user.isFeePaid()?value(event.getPaidPrice()):value(event.getUnpaidPrice());
        int amount=requestedAmount==null?expectedAmount:requestedAmount;
        if(amount!=expectedAmount)throw new IllegalArgumentException("현재 회원 상태에 적용되는 금액과 요청 금액이 다릅니다.");
        ParticipationStatus participationStatus=amount>0?ParticipationStatus.PAID:ParticipationStatus.APPLIED;
        Participation p=repository.save(new Participation(user,event,participationStatus,amount));
        notificationService.create(user,event.getTitle()+" 신청 완료","신청 내역에서 상태를 확인할 수 있습니다.",NotificationType.EVENT,"/mypage/applications");
        publish(eventId, "APPLIED");
        return ParticipationResponse.from(p);
    }

    @Transactional
    public ParticipationResponse cancel(Long eventId, Integer requestedRefundAmount){
        User user=currentUser.requireUser();
        Participation p=repository.findByUserIdAndEventId(user.getId(),eventId).orElseThrow(()->new IllegalArgumentException("신청 내역을 찾을 수 없습니다."));
        if(!ACTIVE.contains(p.getStatus()))throw new IllegalStateException("취소 가능한 신청 상태가 아닙니다.");
        int refund=requestedRefundAmount==null?p.getAmount():Math.max(0,Math.min(requestedRefundAmount,p.getAmount()));
        p.cancel(refund);
        notificationService.create(user,p.getEvent().getTitle()+" 신청 취소 완료",refund+"원 환불 요청이 접수되었습니다.",NotificationType.REFUND,"/mypage/cancellations");
        publish(eventId, "CANCELLED");
        return ParticipationResponse.from(p);
    }

    private void publish(Long eventId, String action) {
        eventPublisher.publishEvent(PublicDataChangedEvent.of(SyncDomain.EVENT, action, eventId));
        eventPublisher.publishEvent(AdminDataChangedEvent.of(SyncDomain.PARTICIPATION, action, eventId));
        eventPublisher.publishEvent(AdminDataChangedEvent.of(SyncDomain.DASHBOARD, action, eventId));
    }

    private int value(Integer v){return v==null?0:v;}
}
