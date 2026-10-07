package com.damoim.bootstrap;

import com.damoim.calendar.entity.CalendarItem;
import com.damoim.calendar.entity.CalendarItemType;
import com.damoim.calendar.repository.CalendarItemRepository;
import com.damoim.event.entity.Event;
import com.damoim.event.entity.EventStatus;
import com.damoim.event.repository.EventRepository;
import com.damoim.favorite.entity.Favorite;
import com.damoim.favorite.repository.FavoriteRepository;
import com.damoim.feepayer.entity.FeePayer;
import com.damoim.feepayer.repository.FeePayerRepository;
import com.damoim.notice.entity.Notice;
import com.damoim.notice.repository.NoticeRepository;
import com.damoim.notification.entity.Notification;
import com.damoim.notification.entity.NotificationType;
import com.damoim.notification.repository.NotificationRepository;
import com.damoim.participation.entity.Participation;
import com.damoim.participation.entity.ParticipationStatus;
import com.damoim.participation.repository.ParticipationRepository;
import com.damoim.spending.entity.SpendingItem;
import com.damoim.spending.repository.SpendingItemRepository;
import com.damoim.survey.entity.Survey;
import com.damoim.survey.repository.SurveyRepository;
import com.damoim.user.entity.User;
import com.damoim.user.entity.UserRole;
import com.damoim.user.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;

@Configuration
public class DemoDataInitializer {

    @Bean
    CommandLineRunner demoData(EventRepository eventRepository,
                               NoticeRepository noticeRepository,
                               CalendarItemRepository calendarRepository,
                               SurveyRepository surveyRepository,
                               SpendingItemRepository spendingRepository,
                               UserRepository userRepository,
                               FeePayerRepository feePayerRepository,
                               ParticipationRepository participationRepository,
                               FavoriteRepository favoriteRepository,
                               NotificationRepository notificationRepository,
                               PasswordEncoder passwordEncoder,
                               @org.springframework.beans.factory.annotation.Value("${damoim.demo-accounts:true}") boolean demoAccounts,
                               @org.springframework.beans.factory.annotation.Value("${damoim.bootstrap-admin.email:}") String bootstrapAdminEmail,
                               @org.springframework.beans.factory.annotation.Value("${damoim.bootstrap-admin.password:}") String bootstrapAdminPassword) {
        return args -> {
            LocalDateTime now = LocalDateTime.now();
            if (eventRepository.count() == 0) {
                eventRepository.save(new Event("MT", "친목도 다지고 잊지 못할 추억을 만들어요.", "가평 자연휴양림",
                    now.plusDays(15), now.plusDays(16), now.minusDays(1), now.plusDays(7),
                    30000, 50000, 120, false, EventStatus.OPEN, "참여자 모집", "/assets/home/event-mt.webp"));
                eventRepository.save(new Event("개강파티", "새 학기의 시작을 함께 즐기는 개강파티", "교내 체육관",
                    now.plusDays(20), now.plusDays(20).plusHours(4), now.minusDays(2), now.plusDays(12),
                    0, 0, 200, false, EventStatus.OPEN, "행사 참여 가능", "/assets/home/event-party.webp"));
                eventRepository.save(new Event("간식행사", "학생회관 1층 로비에서 간식을 받아가세요.", "학생회관 1층",
                    now.plusDays(5), now.plusDays(5).plusHours(2), now.minusDays(2), now.plusDays(4),
                    0, 0, 80, false, EventStatus.OPEN, "선착순 참여", "/assets/home/event-snack.webp"));
                eventRepository.save(new Event("학생회비 납부", "학생회비 납부자 인증 및 상태 확인", "온라인",
                    now, now.plusMonths(4), now.minusMonths(1), now.plusMonths(4),
                    0, 0, null, false, EventStatus.ALWAYS, "상시 진행", "/assets/home/event-fee.webp"));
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
                surveyRepository.save(new Survey("개강파티 수요조사", "여러분의 의견이 더 좋은 행사를 만듭니다!", now.minusDays(3), now.plusDays(4), "OPEN", 0, "[{\"id\":1,\"type\":\"single\",\"title\":\"개강파티에서 가장 기대되는 프로그램은?\",\"options\":[\"공연\",\"게임\",\"먹거리\",\"포토존\"]}]"));
                surveyRepository.save(new Survey("MT 위치 투표", "어디로 떠날까요?", now.minusDays(2), now.plusDays(3), "OPEN", 0, "[{\"id\":1,\"type\":\"single\",\"title\":\"희망하는 MT 장소는?\",\"options\":[\"가평\",\"춘천\",\"양평\",\"대성리\"]}]"));
                surveyRepository.save(new Survey("과잠 디자인 투표", "여러분의 선택을 기다립니다", now.minusDays(1), now.plusDays(8), "OPEN", 0, "[{\"id\":1,\"type\":\"single\",\"title\":\"선호하는 과잠 디자인은?\",\"options\":[\"A안\",\"B안\",\"C안\"]}]"));
            }

            // 이전 Docker 볼륨에 questionsJson=[] 로 남아 있어도 실제 설문 제출을 테스트할 수 있도록 개발 데이터만 보정합니다.
            surveyRepository.findAll().forEach(survey -> {
                if (survey.getQuestionsJson() == null || survey.getQuestionsJson().isBlank() || "[]".equals(survey.getQuestionsJson().trim())) {
                    String questions = switch (survey.getTitle()) {
                        case "MT 위치 투표" -> "[{\"id\":1,\"type\":\"single\",\"title\":\"희망하는 MT 장소는?\",\"options\":[\"가평\",\"춘천\",\"양평\",\"대성리\"]}]";
                        case "과잠 디자인 투표" -> "[{\"id\":1,\"type\":\"single\",\"title\":\"선호하는 과잠 디자인은?\",\"options\":[\"A안\",\"B안\",\"C안\"]}]";
                        case "개강파티 수요조사" -> "[{\"id\":1,\"type\":\"single\",\"title\":\"개강파티에서 가장 기대되는 프로그램은?\",\"options\":[\"공연\",\"게임\",\"먹거리\",\"포토존\"]}]";
                        default -> null;
                    };
                    if (questions != null) {
                        survey.update(survey.getTitle(), survey.getSubtitle(), survey.getStartAt(), survey.getEndAt(), survey.getStatus(), questions);
                        surveyRepository.save(survey);
                    }
                }
            });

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

            // Keep every registered student visible in the admin member list, including accounts created before this version.
            userRepository.findAll().stream()
                .filter(user -> user.getRole() == UserRole.STUDENT)
                .forEach(user -> feePayerRepository.findFirstByStudentIdAndNameAndPhone(
                    user.getStudentId(), user.getName(), user.getPhone()
                ).orElseGet(() -> feePayerRepository.save(new FeePayer(
                    user.getStudentId(), user.getName(), user.getPhone(), user.isFeePaid(), user.isIdentityVerified()
                ))));

            // The public database has no demo users. An administrator is created only when an explicit password is supplied.
            if (bootstrapAdminEmail != null && !bootstrapAdminEmail.isBlank()
                && bootstrapAdminPassword != null && !bootstrapAdminPassword.isBlank()) {
                String normalizedEmail = bootstrapAdminEmail.trim().toLowerCase();
                userRepository.findByEmail(normalizedEmail)
                    .map(existing -> {
                        existing.resetDevelopmentLogin(passwordEncoder.encode(bootstrapAdminPassword), UserRole.ADMIN);
                        return userRepository.save(existing);
                    })
                    .orElseGet(() -> userRepository.save(new User(
                        normalizedEmail, passwordEncoder.encode(bootstrapAdminPassword), "관리자", "ADMIN-PUBLIC",
                        "010-0000-0000", "학생회", "관리자", UserRole.ADMIN, true, true
                    )));
            }

            if(!demoAccounts)return;
            User student=userRepository.findByEmail("damoim@seoultech.ac.kr")
                .map(existing -> {
                    existing.resetDevelopmentLogin(passwordEncoder.encode("damoim1234"), UserRole.STUDENT);
                    return userRepository.save(existing);
                })
                .orElseGet(()->userRepository.save(
                    new User("damoim@seoultech.ac.kr",passwordEncoder.encode("damoim1234"),"김다모","23123456","010-1234-5678","컴퓨터공학과","3학년",UserRole.STUDENT,true,true)
                ));
            userRepository.findByEmail("admin@seoultech.ac.kr")
                .map(existing -> {
                    existing.resetDevelopmentLogin(passwordEncoder.encode("admin1234"), UserRole.ADMIN);
                    return userRepository.save(existing);
                })
                .orElseGet(()->userRepository.save(
                    new User("admin@seoultech.ac.kr",passwordEncoder.encode("admin1234"),"관리자","ADMIN-001","010-0000-0000","학생회","관리자",UserRole.ADMIN,true,true)
                ));

            if (feePayerRepository.count() == 0) {
                feePayerRepository.save(new FeePayer("23123456","김다모","010-1234-5678",true,true));
                feePayerRepository.save(new FeePayer("22123451","이서울","010-2345-6789",true,true));
                feePayerRepository.save(new FeePayer("24123452","박화랑","010-3456-7890",false,true));
                feePayerRepository.save(new FeePayer("23123453","최테크","010-4567-8901",false,false));
            }

            var mt=eventRepository.findAll().stream().filter(e->e.getTitle().equals("MT")).findFirst().orElse(null);
            var party=eventRepository.findAll().stream().filter(e->e.getTitle().equals("개강파티")).findFirst().orElse(null);
            var jacket=eventRepository.findAll().stream().filter(e->e.getTitle().equals("과잠 공동구매")).findFirst().orElse(null);
            if (participationRepository.findByUserIdOrderByAppliedAtDesc(student.getId()).isEmpty()) {
                if(mt!=null) participationRepository.save(new Participation(student,mt,ParticipationStatus.PAID,30000));
                if(party!=null) participationRepository.save(new Participation(student,party,ParticipationStatus.APPLIED,0));
            }
            if (favoriteRepository.findByUserIdOrderByCreatedAtDesc(student.getId()).isEmpty()) {
                if(mt!=null) favoriteRepository.save(new Favorite(student,mt));
                if(jacket!=null) favoriteRepository.save(new Favorite(student,jacket));
            }
            if (notificationRepository.findByUserIdOrderByCreatedAtDesc(student.getId()).isEmpty()) {
                if(party!=null) notificationRepository.save(new Notification(student,"개강파티 신청 마감 임박","신청 마감까지 얼마 남지 않았습니다.",NotificationType.EVENT,"/events/"+party.getId()));
                if(mt!=null) notificationRepository.save(new Notification(student,"MT 장소 투표 결과 발표","가평이 최종 장소로 선정되었습니다.",NotificationType.SURVEY,"/surveys/2"));
                notificationRepository.save(new Notification(student,"학생회비 납부 인증 완료","납부자 인증이 완료되었습니다.",NotificationType.PAYMENT,"/mypage"));
            }
        };
    }
}
