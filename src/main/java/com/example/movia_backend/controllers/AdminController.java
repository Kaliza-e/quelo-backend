package com.example.movia_backend.controllers;

import com.example.movia_backend.models.*;
import com.example.movia_backend.repository.*;
import com.example.movia_backend.service.TicketService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
// @PreAuthorize("hasRole('ADMIN')") TEMPORARY BYPASS
public class AdminController {

    @Autowired
    private BusRepository busRepository;

    @Autowired
    private RouteRepository routeRepository;

    @Autowired
    private ScheduleRepository scheduleRepository;

    @Autowired
    private DriverRepository driverRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TicketService ticketService;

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

        System.out.println("Incoming schedule payload:");
        System.out.println("  Bus id: " + (schedule.getBus() != null ? schedule.getBus().getId() : null));
        System.out.println("  Route id: " + (schedule.getRoute() != null ? schedule.getRoute().getId() : null));
        System.out.println("  Driver id: " + (schedule.getDriver() != null ? schedule.getDriver().getId() : null));

        if (schedule.getBus() != null && schedule.getBus().getId() != null) {
            Bus bus = busRepository.findById(schedule.getBus().getId())
                    .orElseThrow(() -> new RuntimeException("Bus not found with id: " + schedule.getBus().getId()));

            System.out.println("Found bus: " + bus.getPlateNumber());
            schedule.setBus(bus);
        }

        if (schedule.getRoute() != null && schedule.getRoute().getId() != null) {
            Route route = routeRepository.findById(schedule.getRoute().getId())
                    .orElseThrow(() -> new RuntimeException("Route not found with id: " + schedule.getRoute().getId()));

            System.out.println("Found route: " + route.getDepartureLocation()
                    + " to " + route.getDestinationLocation());

            schedule.setRoute(route);
        }

        if (schedule.getDriver() != null && schedule.getDriver().getId() != null) {
            Driver driver = driverRepository.findById(schedule.getDriver().getId())
                    .orElseThrow(() -> new RuntimeException(
                            "Driver not found with id: " + schedule.getDriver().getId()));

            System.out.println("Found driver: " + driver.getFirstName() + " " + driver.getLastName());

            schedule.setDriver(driver);
        }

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

    // ===================== BOOKINGS =====================

    @GetMapping("/bookings")
    public List<Ticket> getBookings() {
        return ticketService.getAllTickets();
    }

    // ===================== DRIVERS =====================

    @GetMapping("/drivers")
    public List<Driver> getDrivers() {
        return driverRepository.findAll();
    }
}