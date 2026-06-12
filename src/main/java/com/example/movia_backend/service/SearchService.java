package com.example.movia_backend.service;

import com.example.movia_backend.dto.RouteSearchResponse;
import com.example.movia_backend.models.Driver;
import com.example.movia_backend.models.Schedule;
import com.example.movia_backend.repository.ScheduleRepository;
import com.example.movia_backend.repository.TicketRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class SearchService {
    @Autowired
    private ScheduleRepository scheduleRepository;

    @Autowired
    private TicketRepository ticketRepository;

    public List<RouteSearchResponse> searchRoutes(
            String from, String to, LocalDate date, LocalTime time
    ) {
        List<Schedule> schedules =
                scheduleRepository.findByRoute_DepartureLocationAndRoute_DestinationLocation(from, to);

        if (date != null) {
            schedules = schedules.stream()
                    .filter(schedule -> schedule.getDepartureTime().toLocalDate().equals(date))
                    .toList();
        }

        if (time != null) {
            schedules = schedules.stream()
                    .filter(schedule -> !schedule.getDepartureTime().toLocalTime().isBefore(time))
                    .toList();
        }

        List<RouteSearchResponse> results = new ArrayList<>();

        for (Schedule schedule : schedules) {
            if (schedule.getBus() == null || schedule.getRoute() == null) {
                continue;
            }

            long bookedSeats = ticketRepository.countActiveBySchedule(schedule);
            Integer capacity = schedule.getBus().getCapacity();
            Integer availableSeats = Math.max(0, capacity - (int) bookedSeats);

            if (availableSeats <= 0) {
                continue;
            }

            String driverName = resolveDriverName(schedule);

            RouteSearchResponse response = new RouteSearchResponse(
                    schedule.getId(),
                    schedule.getRoute().getId(),
                    schedule.getRoute().getDepartureLocation(),
                    schedule.getRoute().getDestinationLocation(),
                    schedule.getRoute().getPrice(),
                    schedule.getBus().getPlateNumber(),
                    driverName,
                    availableSeats,
                    schedule.getDepartureTime(),
                    schedule.getArrivalTime(),
                    schedule.getBus().getCapacity()
            );

            results.add(response);
        }

        return results;
    }

    private String resolveDriverName(Schedule schedule) {
        Driver driver = schedule.getDriver();
        if (driver == null && schedule.getBus() != null) {
            driver = schedule.getBus().getDriver();
        }
        if (driver == null) {
            return "Unassigned";
        }
        return driver.getFirstName() + " " + driver.getLastName();
    }
}
