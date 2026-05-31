package com.example.movia_backend.controllers;

import com.example.movia_backend.models.Bus;
import com.example.movia_backend.models.Route;
import com.example.movia_backend.models.Schedule;
import com.example.movia_backend.models.User;
import com.example.movia_backend.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    @Autowired
    private BusRepository busRepository;

    @Autowired
    private RouteRepository routeRepository;

    @Autowired
    private ScheduleRepository scheduleRepository;

    @Autowired
    private UserRepository userRepository;

    // ===================== BUSES =====================

    @PostMapping("/buses")
    public Bus createBus(@RequestBody Bus bus) {
        return busRepository.save(bus);
    }

    @GetMapping("/buses")
    public List<Bus> getAllBuses() {
        return busRepository.findAll();
    }

    @DeleteMapping("/buses/{id}")
    public void deleteBus(@PathVariable Long id) {
        busRepository.deleteById(id);
    }

    // ===================== ROUTES =====================

    @PostMapping("/routes")
    public Route createRoute(@RequestBody Route route) {
        return routeRepository.save(route);
    }

    @GetMapping("/routes")
    public List<Route> getRoutes() {
        return routeRepository.findAll();
    }

    // ===================== SCHEDULES =====================

    @PostMapping("/schedules")
    public Schedule createSchedule(@RequestBody Schedule schedule) {
        return scheduleRepository.save(schedule);
    }

    @GetMapping("/schedules")
    public List<Schedule> getSchedules() {
        return scheduleRepository.findAll();
    }

    // ===================== USERS =====================

    @GetMapping("/users")
    public List<User> getUsers() {
        return userRepository.findAll();
    }
}