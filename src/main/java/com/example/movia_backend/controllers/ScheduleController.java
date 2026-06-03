package com.example.movia_backend.controllers;

import com.example.movia_backend.models.Schedule;
import com.example.movia_backend.service.ScheduleService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/schedules")
public class ScheduleController {

    @Autowired
    private ScheduleService scheduleService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public Schedule createSchedule(@RequestBody Schedule schedule) {
        return scheduleService.saveSchedule(schedule);
    }

    @GetMapping
    public List<Schedule> getAllSchedules() {

        return scheduleService.getAllSchedules();
    }

    @GetMapping("/route/{routeId}")
    public List<Schedule> getSchedulesByRoute(@PathVariable Long routeId) {
        return scheduleService.getSchedulesByRoute(routeId);
    }

    @GetMapping("/{scheduleId}/booked-seats")
    public List<Integer> getBookedSeats(@PathVariable Long scheduleId) {
        return scheduleService.getBookedSeats(scheduleId);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Schedule updateSchedule(@PathVariable Long id, @RequestBody Schedule schedule) {
        Schedule existing = scheduleService.getScheduleById(id)
                .orElseThrow(() -> new RuntimeException("Schedule not found"));

        existing.setDepartureTime(schedule.getDepartureTime());
        existing.setArrivalTime(schedule.getArrivalTime());
        existing.setBus(schedule.getBus());
        existing.setRoute(schedule.getRoute());
        existing.setDriver(schedule.getDriver());

        return scheduleService.saveSchedule(existing);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void deleteSchedule(@PathVariable Long id) {
        scheduleService.deleteSchedule(id);
    }
}
