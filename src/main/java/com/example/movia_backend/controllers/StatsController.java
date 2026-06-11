package com.example.movia_backend.controllers;

import com.example.movia_backend.models.*;
import com.example.movia_backend.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/stats")
public class StatsController {

    @Autowired
    private DriverRepository driverRepository;

    @Autowired
    private TicketRepository ticketRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ScheduleRepository scheduleRepository;

    @Autowired
    private BusRepository busRepository;

    @Autowired
    private RouteRepository routeRepository;

    // ===================== PASSENGER STATS =====================

    @GetMapping("/passenger/{passengerId}")
    @PreAuthorize("hasAnyRole('PASSENGER', 'ADMIN')")
    public Map<String, Object> getPassengerStats(@PathVariable Long passengerId) {
        List<Ticket> tickets = ticketRepository.findByPassengerId(passengerId);

        long total = tickets.size();
        long upcoming = tickets.stream()
                .filter(t -> t.getSchedule() != null &&
                        t.getSchedule().getDepartureTime() != null &&
                        t.getSchedule().getDepartureTime().isAfter(java.time.LocalDateTime.now()))
                .count();
        long completed = tickets.stream()
                .filter(t -> "COMPLETED".equals(t.getBookingStatus()))
                .count();

        Map<String, Object> stats = new HashMap<>();
        stats.put("total", total);
        stats.put("upcoming", upcoming);
        stats.put("completed", completed);
        return stats;
    }

    // ===================== DRIVER STATS =====================

    @GetMapping("/driver/{driverId}")
    @PreAuthorize("hasAnyRole('DRIVER', 'ADMIN')")
    public Map<String, Object> getDriverStats(@PathVariable Long driverId) {
        List<Schedule> schedules = scheduleRepository.findByBus_Driver_Id(driverId);

        long totalTrips = schedules.size();
        long todayTrips = schedules.stream()
                .filter(s -> s.getDepartureTime() != null &&
                        s.getDepartureTime().toLocalDate().equals(java.time.LocalDate.now()))
                .count();

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalTrips", totalTrips);
        stats.put("todayTrips", todayTrips);
        stats.put("upcomingTrips", totalTrips - todayTrips);
        stats.put("rating", 4.8);
        return stats;
    }

    // ===================== ADMIN STATS =====================

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> getAdminStats() {
        long totalUsers = userRepository.count();
        long totalDrivers = userRepository.findByRole(Role.DRIVER).size();
        long totalBuses = busRepository.count();
        long totalRoutes = routeRepository.count();
        long totalTickets = ticketRepository.count();
        long totalBookings = totalTickets;

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", totalUsers);
        stats.put("totalDrivers", totalDrivers);
        stats.put("totalBuses", totalBuses);
        stats.put("totalRoutes", totalRoutes);
        stats.put("bookings", totalBookings);
        stats.put("revenue", totalBookings * 3000); // avg 3000 RWF per ticket
        return stats;
    }
}
