package com.example.movia_backend.service;

import com.example.movia_backend.dto.RouteBusGroupResponse;
import com.example.movia_backend.dto.RouteSearchResponse;
import com.example.movia_backend.models.Bus;
import com.example.movia_backend.models.BusCompany;
import com.example.movia_backend.models.Driver;
import com.example.movia_backend.models.Schedule;
import com.example.movia_backend.repository.ScheduleRepository;
import com.example.movia_backend.repository.TicketRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.*;
import java.util.stream.Collectors;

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
            String busCompanyName = schedule.getBus().getBusCompany() != null ? 
                schedule.getBus().getBusCompany().getName() : "Unknown";
            String busType = schedule.getBus().getBusType() != null ? 
                schedule.getBus().getBusType() : "Standard";
            Long busCompanyId = schedule.getBus().getBusCompany() != null ? 
                schedule.getBus().getBusCompany().getId() : null;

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
                    schedule.getBus().getCapacity(),
                    busCompanyName,
                    busType,
                    busCompanyId
            );

            results.add(response);
        }

        return results;
    }

    public List<RouteBusGroupResponse> getRoutesGroupedByBusCompanies(String from, String to) {
        List<Schedule> schedules;
        if (from == null || from.isEmpty() || to == null || to.isEmpty()) {
            schedules = scheduleRepository.findAll();
        } else {
            schedules = scheduleRepository.findByRoute_DepartureLocationAndRoute_DestinationLocation(from, to);
        }

        // Group by route
        Map<Long, List<Schedule>> groupedByRoute = schedules.stream()
                .filter(s -> s.getRoute() != null)
                .collect(Collectors.groupingBy(s -> s.getRoute().getId()));

        List<RouteBusGroupResponse> results = new ArrayList<>();

        for (Map.Entry<Long, List<Schedule>> entry : groupedByRoute.entrySet()) {
            List<Schedule> routeSchedules = entry.getValue();
            if (routeSchedules.isEmpty()) continue;

            var firstSchedule = routeSchedules.get(0);
            var route = firstSchedule.getRoute();

            // Group by bus company
            Map<Long, List<Schedule>> groupedByCompany = routeSchedules.stream()
                    .filter(s -> s.getBus() != null && s.getBus().getBusCompany() != null)
                    .collect(Collectors.groupingBy(s -> s.getBus().getBusCompany().getId()));

            List<RouteBusGroupResponse.BusCompanyInfo> companyInfos = new ArrayList<>();

            for (Map.Entry<Long, List<Schedule>> companyEntry : groupedByCompany.entrySet()) {
                List<Schedule> companySchedules = companyEntry.getValue();
                if (companySchedules.isEmpty()) continue;

                BusCompany company = companySchedules.get(0).getBus().getBusCompany();

                // Group by bus type within company
                Map<String, List<Schedule>> groupedByBusType = companySchedules.stream()
                        .filter(s -> s.getBus().getBusType() != null)
                        .collect(Collectors.groupingBy(s -> s.getBus().getBusType()));

                List<RouteBusGroupResponse.BusTypeInfo> busTypeInfos = new ArrayList<>();

                for (Map.Entry<String, List<Schedule>> busTypeEntry : groupedByBusType.entrySet()) {
                    String busType = busTypeEntry.getKey();
                    List<Schedule> busTypeSchedules = busTypeEntry.getValue();

                    if (!busTypeSchedules.isEmpty()) {
                        Bus sampleBus = busTypeSchedules.get(0).getBus();
                        Double avgPrice = busTypeSchedules.stream()
                                .filter(s -> s.getRoute() != null && s.getRoute().getPrice() != null)
                                .mapToDouble(s -> s.getRoute().getPrice())
                                .average()
                                .orElse(0.0);

                        RouteBusGroupResponse.BusTypeInfo busTypeInfo = 
                                new RouteBusGroupResponse.BusTypeInfo(
                                        busType,
                                        sampleBus.getCapacity(),
                                        avgPrice,
                                        busTypeSchedules.size()
                                );
                        busTypeInfos.add(busTypeInfo);
                    }
                }

                RouteBusGroupResponse.BusCompanyInfo companyInfo = 
                        new RouteBusGroupResponse.BusCompanyInfo(
                                company.getId(),
                                company.getName(),
                                company.getLogoUrl(),
                                busTypeInfos
                        );
                companyInfos.add(companyInfo);
            }

            RouteBusGroupResponse response = new RouteBusGroupResponse(
                    route.getId(),
                    route.getDepartureLocation(),
                    route.getDestinationLocation(),
                    companyInfos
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
