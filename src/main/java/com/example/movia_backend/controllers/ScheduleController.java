package com.example.movia_backend.controllers;

import com.example.movia_backend.models.Schedule;
import com.example.movia_backend.models.Bus;
import com.example.movia_backend.models.Route;
import com.example.movia_backend.models.Driver;
import com.example.movia_backend.repository.BusRepository;
import com.example.movia_backend.repository.RouteRepository;
import com.example.movia_backend.repository.DriverRepository;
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

    @Autowired
    private BusRepository busRepository;

    @Autowired
    private RouteRepository routeRepository;

    @Autowired
    private DriverRepository driverRepository;

    @PostMapping
    // @PreAuthorize("hasRole('ADMIN')") TEMPORARY BYPASS
    public Schedule createSchedule(@RequestBody Schedule schedule) {
        if (schedule.getBus() != null && schedule.getBus().getId() != null) {
            Bus bus = busRepository.findById(schedule.getBus().getId())
                    .orElseThrow(() -> new RuntimeException("Bus not found with id: " + schedule.getBus().getId()));
            schedule.setBus(bus);
        }
        if (schedule.getRoute() != null && schedule.getRoute().getId() != null) {
            Route route = routeRepository.findById(schedule.getRoute().getId())
                    .orElseThrow(() -> new RuntimeException("Route not found with id: " + schedule.getRoute().getId()));
            schedule.setRoute(route);
        }
        if (schedule.getDriver() != null && schedule.getDriver().getId() != null) {
            Driver driver = driverRepository.findById(schedule.getDriver().getId())
                    .orElseThrow(
                            () -> new RuntimeException("Driver not found with id: " + schedule.getDriver().getId()));
            schedule.setDriver(driver);
        }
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
    // @PreAuthorize("hasRole('ADMIN')") TEMPORARY BYPASS
    public Schedule updateSchedule(@PathVariable Long id, @RequestBody Schedule schedule) {
        Schedule existing = scheduleService.getScheduleById(id)
                .orElseThrow(() -> new RuntimeException("Schedule not found"));

        existing.setDepartureTime(schedule.getDepartureTime());
        existing.setArrivalTime(schedule.getArrivalTime());

        if (schedule.getBus() != null && schedule.getBus().getId() != null) {
            Bus bus = busRepository.findById(schedule.getBus().getId())
                    .orElseThrow(() -> new RuntimeException("Bus not found with id: " + schedule.getBus().getId()));
            existing.setBus(bus);
        }
        if (schedule.getRoute() != null && schedule.getRoute().getId() != null) {
            Route route = routeRepository.findById(schedule.getRoute().getId())
                    .orElseThrow(() -> new RuntimeException("Route not found with id: " + schedule.getRoute().getId()));
            existing.setRoute(route);
        }
        if (schedule.getDriver() != null && schedule.getDriver().getId() != null) {
            Driver driver = driverRepository.findById(schedule.getDriver().getId())
                    .orElseThrow(
                            () -> new RuntimeException("Driver not found with id: " + schedule.getDriver().getId()));
            existing.setDriver(driver);
        } else {
            existing.setDriver(null);
        }

        return scheduleService.saveSchedule(existing);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void deleteSchedule(@PathVariable Long id) {
        scheduleService.deleteSchedule(id);
    }
}
