package com.example.movia_backend.controllers;

import com.example.movia_backend.models.*;
import com.example.movia_backend.repository.*;
import com.example.movia_backend.service.ReportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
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

    @Autowired
    private ReportService reportService;

    // ===================== REPORTING STATS =====================

    @GetMapping("/reports/daily")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Resource> getDailyReport() {
        String csv = reportService.generateDailyReport();
        return generateCsvResponse(csv, "daily_report.csv");
    }

    @GetMapping("/reports/weekly")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Resource> getWeeklyReport() {
        String csv = reportService.generateWeeklyReport();
        return generateCsvResponse(csv, "weekly_report.csv");
    }

    @GetMapping("/reports/monthly")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Resource> getMonthlyReport() {
        String csv = reportService.generateMonthlyReport();
        return generateCsvResponse(csv, "monthly_report.csv");
    }

    private ResponseEntity<Resource> generateCsvResponse(String csvContent, String filename) {
        ByteArrayResource resource = new ByteArrayResource(csvContent.getBytes());
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + filename)
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(resource);
    }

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
        // First try to find driver by userId (self-registered)
        // then fall back to direct driver id (admin-created)
        List<Schedule> schedules;

        java.util.Optional<Driver> driverByUserId = driverRepository.findByUserId(driverId);
        if (driverByUserId.isPresent()) {
            schedules = scheduleRepository.findByDriver_Id(driverByUserId.get().getId());
        } else {
            schedules = scheduleRepository.findByDriver_Id(driverId);
        }

        long totalTrips = schedules.size();
        long todayTrips = schedules.stream()
                .filter(s -> s.getDepartureTime() != null &&
                        s.getDepartureTime().toLocalDate().equals(java.time.LocalDate.now()))
                .count();
        long upcomingTrips = schedules.stream()
                .filter(s -> s.getDepartureTime() != null &&
                        s.getDepartureTime().isAfter(java.time.LocalDateTime.now()))
                .count();

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalTrips", totalTrips);
        stats.put("todayTrips", todayTrips);
        stats.put("upcomingTrips", upcomingTrips);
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

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", totalUsers);
        stats.put("totalDrivers", totalDrivers);
        stats.put("totalBuses", totalBuses);
        stats.put("totalRoutes", totalRoutes);
        stats.put("bookings", totalTickets);
        stats.put("revenue", totalTickets * 3000L); // avg 3000 RWF per ticket
        return stats;
    }
}