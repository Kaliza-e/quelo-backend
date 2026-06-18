package com.example.movia_backend.controllers;

import org.springframework.transaction.annotation.Transactional;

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



    @Transactional
    @PostMapping
    public Schedule createSchedule(@RequestBody Schedule scheduleRequest) {
      
        Schedule schedule = new Schedule();
        schedule.setDepartureTime(scheduleRequest.getDepartureTime());
        schedule.setArrivalTime(scheduleRequest.getArrivalTime());

        if (scheduleRequest.getBus() != null && scheduleRequest.getBus().getId() != null) {
            Bus bus = busRepository.findById(scheduleRequest.getBus().getId())
                    .orElseThrow(() -> new RuntimeException(
                            "Bus not found with id: " + scheduleRequest.getBus().getId()));
            schedule.setBus(bus);
        }

        if (scheduleRequest.getRoute() != null && scheduleRequest.getRoute().getId() != null) {
            Route route = routeRepository.findById(scheduleRequest.getRoute().getId())
                    .orElseThrow(() -> new RuntimeException(
                            "Route not found with id: " + scheduleRequest.getRoute().getId()));
            schedule.setRoute(route);
        }

        if (scheduleRequest.getDriver() != null && scheduleRequest.getDriver().getId() != null) {
            Driver driver = driverRepository.findById(scheduleRequest.getDriver().getId())
                    .orElseThrow(() -> new RuntimeException(
                            "Driver not found with id: " + scheduleRequest.getDriver().getId()));
            schedule.setDriver(driver);
        } else {
            schedule.setDriver(null);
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
    public Schedule updateSchedule(@PathVariable Long id, @RequestBody Schedule scheduleRequest) {
        Schedule existing = scheduleService.getScheduleById(id)
                .orElseThrow(() -> new RuntimeException("Schedule not found with id: " + id));

        existing.setDepartureTime(scheduleRequest.getDepartureTime());
        existing.setArrivalTime(scheduleRequest.getArrivalTime());

        if (scheduleRequest.getBus() != null && scheduleRequest.getBus().getId() != null) {
            Bus bus = busRepository.findById(scheduleRequest.getBus().getId())
                    .orElseThrow(() -> new RuntimeException(
                            "Bus not found with id: " + scheduleRequest.getBus().getId()));
            existing.setBus(bus);
        }

        if (scheduleRequest.getRoute() != null && scheduleRequest.getRoute().getId() != null) {
            Route route = routeRepository.findById(scheduleRequest.getRoute().getId())
                    .orElseThrow(() -> new RuntimeException(
                            "Route not found with id: " + scheduleRequest.getRoute().getId()));
            existing.setRoute(route);
        }

        if (scheduleRequest.getDriver() != null && scheduleRequest.getDriver().getId() != null) {
            Driver driver = driverRepository.findById(scheduleRequest.getDriver().getId())
                    .orElseThrow(() -> new RuntimeException(
                            "Driver not found with id: " + scheduleRequest.getDriver().getId()));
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