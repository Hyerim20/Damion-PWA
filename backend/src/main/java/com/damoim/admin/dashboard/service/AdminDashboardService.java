package com.damoim.admin.dashboard.service;

import com.damoim.admin.dashboard.dto.DashboardResponse;
import com.damoim.event.entity.EventStatus;
import com.damoim.event.repository.EventRepository;
import com.damoim.feepayer.repository.FeePayerRepository;
import com.damoim.participation.entity.ParticipationStatus;
import com.damoim.participation.repository.ParticipationRepository;
import com.damoim.spending.repository.SpendingItemRepository;
import com.damoim.chat.repository.ChatConversationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class AdminDashboardService {
    private static final List<ParticipationStatus> ACTIVE = List.of(ParticipationStatus.APPLIED, ParticipationStatus.PAYMENT_REQUIRED, ParticipationStatus.PAID);
    private final EventRepository eventRepository;
    private final ParticipationRepository participationRepository;
    private final FeePayerRepository feePayerRepository;
    private final SpendingItemRepository spendingRepository;
    private final ChatConversationRepository chatConversationRepository;

    public AdminDashboardService(EventRepository eventRepository, ParticipationRepository participationRepository,
                                 FeePayerRepository feePayerRepository, SpendingItemRepository spendingRepository, ChatConversationRepository chatConversationRepository) {
        this.eventRepository=eventRepository; this.participationRepository=participationRepository;
        this.feePayerRepository=feePayerRepository; this.spendingRepository=spendingRepository; this.chatConversationRepository=chatConversationRepository;
    }

    public DashboardResponse get() {
        long paid=feePayerRepository.countByPaidTrue();
        long unpaid=feePayerRepository.countByPaidFalse();
        long totalFee=paid+unpaid;
        double rate=totalFee==0?0:Math.round((paid*1000.0/totalFee))/10.0;
        LocalDateTime weekAgo=LocalDateTime.now().minusDays(7);
        long weeklyApplicants=participationRepository.countByAppliedAtAfterAndStatusIn(weekAgo,ACTIVE);
        long weeklyPaid=feePayerRepository.countByPaidTrueAndUploadedAtAfter(weekAgo);
        long weeklyInquiries=chatConversationRepository.countByCreatedAtAfter(weekAgo);
        long revenue=spendingRepository.findAllByOrderByUsedAtDesc().stream().mapToLong(x->x.getIncome()).sum();
        int ongoing=eventRepository.findByStatusInOrderByApplyEndAtAsc(List.of(EventStatus.OPEN,EventStatus.ALWAYS)).size();

        List<DashboardResponse.CapacityPoint> capacities=eventRepository.findAll().stream()
            .filter(e->e.getCapacity()!=null)
            .map(e->{long count=participationRepository.countActiveByEvent(e.getId(),ACTIVE);int r=e.getCapacity()==0?0:(int)Math.min(100,Math.round(count*100.0/e.getCapacity()));return new DashboardResponse.CapacityPoint(e.getId(),e.getTitle(),count,e.getCapacity(),r);})
            .sorted((a,b)->Integer.compare(b.rate(),a.rate()))
            .limit(6).toList();

        List<DashboardResponse.TrendPoint> trend=new ArrayList<>();
        DateTimeFormatter fmt=DateTimeFormatter.ofPattern("MM.dd");
        // FeePayer 테이블은 현재 상태 명단이므로 1단계에서는 최근 6일 시각화용 누적 스냅샷을 현재 값 기준으로 제공합니다.
        // 다음 단계에서 FeePayerUploadHistory를 추가해 진짜 시계열로 교체합니다.
        for(int i=5;i>=0;i--){
            long people=Math.max(0,paid-(long)i*Math.max(1,Math.round(Math.max(1,paid)*0.008)));
            long amount=totalFee==0?0:Math.round(revenue*(people/(double)Math.max(1,paid)));
            trend.add(new DashboardResponse.TrendPoint(LocalDate.now().minusDays(i).format(fmt),amount,people));
        }
        return new DashboardResponse(ongoing,participationRepository.countByStatusIn(ACTIVE),paid,unpaid,rate,
            weeklyApplicants,weeklyPaid,weeklyInquiries,revenue,trend,capacities);
    }
}
