package com.damoim.bootstrap;

import com.damoim.calendar.entity.CalendarItem;
import com.damoim.calendar.entity.CalendarItemType;
import com.damoim.calendar.repository.CalendarItemRepository;
import com.damoim.event.entity.Event;
import com.damoim.event.entity.EventStatus;
import com.damoim.event.repository.EventRepository;
import com.damoim.notice.entity.Notice;
import com.damoim.notice.repository.NoticeRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.LocalDateTime;

@Configuration
public class DemoDataInitializer {

    @Bean
    CommandLineRunner demoData(EventRepository eventRepository,
                               NoticeRepository noticeRepository,
                               CalendarItemRepository calendarRepository) {
        return args -> {
            if (eventRepository.count() == 0) {
                LocalDateTime now = LocalDateTime.now();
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

            if (noticeRepository.count() == 0) {
                LocalDateTime now = LocalDateTime.now();
                noticeRepository.save(new Notice("2026 개강파티 안내", "개강파티 일정과 신청 방법을 안내합니다.", now.minusDays(1), true));
                noticeRepository.save(new Notice("MT 장소 및 일정 확정", "MT 장소와 세부 일정이 확정되었습니다.", now.minusDays(3), false));
                noticeRepository.save(new Notice("간식행사 진행 안내", "학생회관 1층에서 간식행사가 진행됩니다.", now.minusDays(5), false));
                noticeRepository.save(new Notice("2학기 학생회 주요 일정", "2학기 학생회 주요 일정을 확인해주세요.", now.minusDays(7), false));
            }

            if (calendarRepository.count() == 0) {
                LocalDateTime now = LocalDateTime.now();
                calendarRepository.save(new CalendarItem("개강파티 신청 마감", now.plusDays(12), null, CalendarItemType.EVENT, 2L));
                calendarRepository.save(new CalendarItem("간식행사 진행", now.plusDays(5), null, CalendarItemType.EVENT, 3L));
                calendarRepository.save(new CalendarItem("MT 참가자 발표", now.plusDays(9), null, CalendarItemType.EVENT, 1L));
                calendarRepository.save(new CalendarItem("과잠 디자인 투표 마감", now.plusDays(18), null, CalendarItemType.SURVEY, 1L));
            }
        };
    }
}
