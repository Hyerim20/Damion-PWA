package com.damoim.calendar.controller;

import com.damoim.calendar.dto.CalendarItemResponse;
import com.damoim.calendar.dto.CalendarUpsertRequest;
import com.damoim.calendar.service.CalendarCommandService;
import com.damoim.global.api.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/calendar")
public class AdminCalendarController {
    private final CalendarCommandService service;

    public AdminCalendarController(CalendarCommandService service) {
        this.service = service;
    }

    @PostMapping
    public ApiResponse<CalendarItemResponse> create(@Valid @RequestBody CalendarUpsertRequest r) {
        return ApiResponse.ok(CalendarItemResponse.from(service.createManual(r.title(), r.startsAt(), r.endsAt(), r.type())));
    }

    @PutMapping("/{id}")
    public ApiResponse<CalendarItemResponse> update(@PathVariable Long id, @Valid @RequestBody CalendarUpsertRequest r) {
        return ApiResponse.ok(CalendarItemResponse.from(service.updateManual(id, r.title(), r.startsAt(), r.endsAt(), r.type())));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        service.deleteManual(id);
        return ApiResponse.ok(null);
    }
}
