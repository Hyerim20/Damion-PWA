package com.damoim.calendar.controller;

import com.damoim.calendar.dto.CalendarItemResponse;
import com.damoim.calendar.service.CalendarQueryService;
import com.damoim.global.api.ApiResponse;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/calendar")
public class CalendarController {
    private final CalendarQueryService calendarQueryService;

    public CalendarController(CalendarQueryService calendarQueryService) {
        this.calendarQueryService = calendarQueryService;
    }

    @GetMapping
    public ApiResponse<List<CalendarItemResponse>> getCalendar(
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Integer month
    ) {
        LocalDate now = LocalDate.now();
        return ApiResponse.ok(calendarQueryService.getMonth(
                year == null ? now.getYear() : year,
                month == null ? now.getMonthValue() : month
        ));
    }
}
