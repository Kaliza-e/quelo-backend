package com.example.movia_backend.service;

import com.example.movia_backend.dto.RouteSearchResponse;
import com.example.movia_backend.models.Schedule;
import com.example.movia_backend.repository.ScheduleRepository;
import com.example.movia_backend.repository.TicketRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;


@Service
public class SearchService {
    @Autowired
    private ScheduleRepository scheduleRepository;

    @Autowired
    private TicketRepository ticketRepository;

    public List<RouteSearchResponse> searchRoutes(
            String from,String to
    ){
        List <Schedule>schedules = scheduleRepository.
                findByRoute_DepartureLocationAndRoute_DestinationLocation(from, to);
        List <RouteSearchResponse>results=new ArrayList<>();
        for(Schedule schedule:schedules){
            Integer bookedSeats=
                    ticketRepository.countByScheduleId(schedule.getId());
            Integer capacity=
                    schedule.getBus().getCapacity();
            Integer availableSeats =
                    capacity - bookedSeats;

            RouteSearchResponse response =
                    new RouteSearchResponse(

                            schedule.getId(),

                            schedule.getRoute()
                                    .getDepartureLocation(),

                            schedule.getRoute()
                                    .getDestinationLocation(),

                            schedule.getRoute()
                                    .getPrice(),

                            schedule.getBus()
                                    .getPlateNumber(),

                            schedule.getBus()
                                    .getDriver()
                                    .getFirstName()
                                    + " "
                                    +
                                    schedule.getBus()
                                            .getDriver()
                                            .getLastName(),

                            availableSeats,

                            schedule.getDepartureTime(),

                            schedule.getArrivalTime()
                    );

            results.add(response);
        }

        return results;
    }
}

