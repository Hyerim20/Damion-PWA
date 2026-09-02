package com.damoim.bootstrap;

import com.damoim.calendar.entity.CalendarItem;
import com.damoim.calendar.entity.CalendarItemType;
import com.damoim.calendar.repository.CalendarItemRepository;
import com.damoim.event.entity.Event;
import com.damoim.event.entity.EventStatus;
import com.damoim.event.repository.EventRepository;
import com.damoim.notice.entity.Notice;
import com.damoim.notice.repository.NoticeRepository;
import com.damoim.survey.entity.Survey;
import com.damoim.survey.repository.SurveyRepository;
import com.damoim.spending.entity.SpendingItem;
import com.damoim.spending.repository.SpendingItemRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.LocalDateTime;

@Configuration
public class DemoDataInitializer {

    @Bean
    CommandLineRunner demoData(EventRepository eventRepository,
                               NoticeRepository noticeRepository,
                               CalendarItemRepository calendarRepository,
                               SurveyRepository surveyRepository,
                               SpendingItemRepository spendingRepository) {
        return args -> {
            LocalDateTime now = LocalDateTime.now();
            if (eventRepository.count() == 0) {
                eventRepository.save(new Event("MT", "친목도 다지고 잊지 못할 추억을 만들어요.", "가평 자연휴양림",
                    now.plusDays(15), now.plusDays(16), now.minusDays(1), now.plusDays(7),
                    30000, 50000, 120, false, EventStatus.OPEN, "참여자 모집", "/event-mt.svg"));
                eventRepository.save(new Event("개강파티", "학교 체육관 및 광장", "교내 체육관",
                    now.plusDays(20), now.plusDays(20).plusHours(4), now.minusDays(2), now.plusDays(12),
                    0, 0, 200, false, EventStatus.OPEN, "행사 참여 가능", "/event-party.svg"));
                eventRepository.save(new Event("간식행사", "학생회관 1층 로비에서 간식을 받아가세요.", "학생회관 1층",
                    now.plusDays(5), now.plusDays(5).plusHours(2), now.minusDays(2), now.plusDays(4),
                    0, 0, 80, false, EventStatus.OPEN, "선착순 참여", "/event-snack.svg"));
                eventRepository.save(new Event("학생회비 납부", "학생회비 납부자 인증 및 상태 확인", "온라인",
                    now, now.plusMonths(4), now.minusMonths(1), now.plusMonths(4),
                    0, 0, null, false, EventStatus.ALWAYS, "상시 진행", "/event-fee.svg"));
            }

            if (!eventRepository.existsByTitle("과잠 공동구매")) {
                eventRepository.save(new Event("과잠 공동구매", "2026학년도 학과 과잠 공동구매", "온라인 신청",
                    now.plusDays(28), now.plusDays(45), now.plusDays(2), now.plusDays(22),
                    68000, 68000, null, false, EventStatus.OPEN, "공동구매", "/assets/home/survey-jacket.png"));
            }

            if (noticeRepository.count() == 0) {
                noticeRepository.save(new Notice("2026 개강파티 안내", "개강파티 일정과 신청 방법을 안내합니다.", now.minusDays(1), true));
                noticeRepository.save(new Notice("MT 장소 및 일정 확정", "MT 장소와 세부 일정이 확정되었습니다.", now.minusDays(3), false));
                noticeRepository.save(new Notice("간식행사 진행 안내", "학생회관 1층에서 간식행사가 진행됩니다.", now.minusDays(5), false));
                noticeRepository.save(new Notice("2학기 학생회 주요 일정", "2학기 학생회 주요 일정을 확인해주세요.", now.minusDays(7), false));
            }

            if (surveyRepository.count() == 0) {
                surveyRepository.save(new Survey("개강파티 수요조사", "여러분의 의견이 더 좋은 행사를 만듭니다!", now.minusDays(3), now.plusDays(4), "OPEN", 412));
                surveyRepository.save(new Survey("MT 위치 투표", "어디로 떠날까요?", now.minusDays(2), now.plusDays(3), "OPEN", 298));
                surveyRepository.save(new Survey("과잠 디자인 투표", "여러분의 선택을 기다립니다", now.minusDays(1), now.plusDays(8), "OPEN", 342));
            }

            if (calendarRepository.count() == 0) {
                calendarRepository.save(new CalendarItem("개강파티 신청 마감", now.plusDays(12), null, CalendarItemType.EVENT, 2L));
                calendarRepository.save(new CalendarItem("간식행사 진행", now.plusDays(5), null, CalendarItemType.EVENT, 3L));
                calendarRepository.save(new CalendarItem("MT 참가자 발표", now.plusDays(9), null, CalendarItemType.EVENT, 1L));
                calendarRepository.save(new CalendarItem("과잠 디자인 투표 마감", now.plusDays(8), null, CalendarItemType.SURVEY, 3L));
                calendarRepository.save(new CalendarItem("MT 위치 투표 마감", now.plusDays(3), null, CalendarItemType.SURVEY, 2L));
                calendarRepository.save(new CalendarItem("학생회비 납부 확인", now.plusDays(16), null, CalendarItemType.PAYMENT, null));
            }

            if (spendingRepository.count() == 0) {
                spendingRepository.save(new SpendingItem(now.minusDays(3), "행사", "개강파티 무대 대여", 0, 1250000, true));
                spendingRepository.save(new SpendingItem(now.minusDays(5), "복지", "시험기간 간식 구입", 0, 482000, true));
                spendingRepository.save(new SpendingItem(now.minusDays(7), "운영", "학생회실 비품 구입", 0, 168000, true));
                spendingRepository.save(new SpendingItem(now.minusDays(12), "회비", "2학기 학생회비 수납", 3540000, 0, false));
            }
        };
    }
}
