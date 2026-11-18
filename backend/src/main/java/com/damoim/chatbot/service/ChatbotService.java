package com.damoim.chatbot.service;

import com.damoim.chatbot.dto.ChatbotResponse;
import com.damoim.event.entity.Event;
import com.damoim.event.entity.EventStatus;
import com.damoim.event.repository.EventRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.NumberFormat;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

@Service
public class ChatbotService {
    private static final Logger log = LoggerFactory.getLogger(ChatbotService.class);
    private static final DateTimeFormatter AT = DateTimeFormatter.ofPattern("yyyy년 M월 d일 HH:mm");
    private final GeminiClient gemini;
    private final EventRepository events;

    public ChatbotService(GeminiClient gemini, EventRepository events) {
        this.gemini = gemini;
        this.events = events;
    }

    @Transactional(readOnly = true)
    public ChatbotResponse answer(String question, List<String> history) {
        try {
            return new ChatbotResponse(gemini.generate(question, facts(LocalDateTime.now()), history == null ? List.of() : history), true, "GEMINI");
        } catch (RuntimeException e) {
            log.warn("Gemini 답변 생성 실패: {}", e.getMessage());
            return new ChatbotResponse("질문을 정확히 이해하지 못했어요. 학생회 상담으로 연결해 드릴까요?", false, "FALLBACK");
        }
    }

    // Gemini가 지어내지 않도록, 답의 근거가 되는 공개 정보만 DB에서 그대로 만들어 준다. 개인 정보(신청·결제 내역)는 넣지 않는다.
    String facts(LocalDateTime now) {
        List<Event> all = events.findAll().stream()
                .sorted(Comparator.comparing(Event::getStartAt, Comparator.nullsLast(Comparator.naturalOrder()))).toList();
        String list = all.stream().map(e -> line(e, now)).collect(Collectors.joining("\n"));
        return "오늘: " + AT.format(now) + "\n"
                + "학생회실 위치: 미래관 305-4호 (서울특별시 노원구 공릉로 232)\n"
                + "환불 규정(모든 유료 행사 공통): 행사 시작 7일 전까지 취소 100% 환불, 1일 전까지 70% 환불, 그 이후 환불 없음. 취소는 마이페이지 > 신청 내역에서 한다.\n"
                + "등록된 행사 목록:\n" + (list.isBlank() ? "(없음)" : list) + "\n"
                + "월별 정리(서버가 날짜로 계산한 정답이므로 기간 질문은 이것을 그대로 쓴다):\n" + months(all, YearMonth.from(now));
    }

    // AI는 날짜 계산을 틀릴 수 있어서, "N월 행사"의 답을 서버가 미리 나눠 둔다: 그 달에 열림 / 그 달에 신청 마감 / 그 달에도 진행 중.
    static String months(List<Event> all, YearMonth now) {
        StringBuilder out = new StringBuilder();
        for (int i = -3; i <= 6; i++) {
            YearMonth m = now.plusMonths(i);
            List<String> opens = all.stream().filter(e -> in(e.getStartAt(), m)).map(Event::getTitle).toList();
            List<String> closes = all.stream().filter(e -> e.getStatus() != EventStatus.ALWAYS && in(e.getApplyEndAt(), m) && !opens.contains(e.getTitle())).map(Event::getTitle).toList();
            List<String> ongoing = all.stream().filter(e -> e.getStartAt() != null && e.getEndAt() != null
                    && YearMonth.from(e.getStartAt()).isBefore(m) && !YearMonth.from(e.getEndAt()).isBefore(m)
                    && !opens.contains(e.getTitle()) && !closes.contains(e.getTitle())).map(Event::getTitle).toList();
            out.append("- ").append(m.getYear()).append("년 ").append(m.getMonthValue()).append("월: 열리는 행사 ")
                    .append(opens.isEmpty() ? "없음" : String.join(", ", opens))
                    .append(" / 신청 마감 ").append(closes.isEmpty() ? "없음" : String.join(", ", closes))
                    .append(" / 계속 진행 중 ").append(ongoing.isEmpty() ? "없음" : String.join(", ", ongoing)).append("\n");
        }
        return out.toString().trim();
    }

    private static boolean in(LocalDateTime t, YearMonth m) {
        return t != null && YearMonth.from(t).equals(m);
    }

    private String line(Event e, LocalDateTime now) {
        return "- " + e.getTitle()
                + " | 행사 상태: " + eventState(e, now)
                + " | 신청 상태: " + applyState(e, now)
                + " | 행사: " + at(e.getStartAt()) + " ~ " + at(e.getEndAt())
                + " | 장소: " + (e.getLocation() == null ? "미정" : e.getLocation())
                + " | 신청 기간: " + at(e.getApplyStartAt()) + " ~ " + at(e.getApplyEndAt())
                + " | 참가비: " + price(e)
                + (e.getCapacity() == null ? "" : " | 정원: " + e.getCapacity() + "명")
                + (e.isRequireFeePaid() ? " | 학생회비 납부자만 신청 가능" : "")
                + (e.getSummary() == null ? "" : " | 소개: " + e.getSummary());
    }

    // '신청 마감'과 '행사 종료'를 AI가 헷갈리지 않게 서버가 따로 계산해 준다.
    static String eventState(Event e, LocalDateTime now) {
        if (e.getStatus() == EventStatus.ALWAYS) return "상시 진행";
        if (e.getStartAt() == null) return "날짜 미정";
        if (now.isBefore(e.getStartAt())) return "시작 전(예정)";
        if (e.getEndAt() != null && now.isAfter(e.getEndAt())) return "종료";
        return "진행 중";
    }

    static String applyState(Event e, LocalDateTime now) {
        if (e.getStatus() == EventStatus.ALWAYS) return "신청 행사가 아님";
        if (e.getStatus() == EventStatus.CLOSED || (e.getApplyEndAt() != null && now.isAfter(e.getApplyEndAt())))
            return "신청 마감";
        if (e.getStatus() == EventStatus.SCHEDULED || (e.getApplyStartAt() != null && now.isBefore(e.getApplyStartAt())))
            return "신청 시작 전";
        return "신청 가능";
    }

    private static String at(LocalDateTime t) {
        return t == null ? "미정" : AT.format(t);
    }

    private static String price(Event e) {
        if (e.getStatus() == EventStatus.ALWAYS) return "등록되지 않음";
        int paid = e.getPaidPrice() == null ? 0 : e.getPaidPrice(), unpaid = e.getUnpaidPrice() == null ? 0 : e.getUnpaidPrice();
        NumberFormat won = NumberFormat.getInstance(Locale.KOREA);
        if (paid == 0 && unpaid == 0) return "무료";
        return paid == unpaid ? won.format(paid) + "원" : "학생회비 납부자 " + won.format(paid) + "원 / 미납부자 " + won.format(unpaid) + "원";
    }
}
