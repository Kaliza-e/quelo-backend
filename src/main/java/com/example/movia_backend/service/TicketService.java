package com.example.movia_backend.service;

import com.example.movia_backend.dto.BookingRequest;
import com.example.movia_backend.models.Schedule;
import com.example.movia_backend.models.Ticket;
import com.example.movia_backend.models.User;

import com.example.movia_backend.repository.ScheduleRepository;
import com.example.movia_backend.repository.TicketRepository;
import com.example.movia_backend.repository.UserRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class TicketService {

    @Autowired
    private SmsService smsService;

    @Autowired
    private TicketRepository ticketRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ScheduleRepository scheduleRepository;

    public Ticket bookTicket(BookingRequest request) {

        // FIND PASSENGER
        User passenger = userRepository.findById(
                request.getPassengerId()
        ).orElseThrow(() ->
                new RuntimeException(
                        "Passenger not found"
                )
        );

        // FIND SCHEDULE
        Schedule schedule = scheduleRepository.findById(
                request.getScheduleId()
        ).orElseThrow(() ->
                new RuntimeException(
                        "Schedule not found"
                )
        );

        // COUNT BOOKED SEATS
        Integer bookedSeats =
                ticketRepository.countByScheduleId(schedule.getId());


        // GET BUS CAPACITY
        Integer busCapacity =
                schedule.getBus().getCapacity();

        // CHECK IF FULL
        if (bookedSeats >= busCapacity) {

            throw new RuntimeException(
                    "Bus is fully booked"
            );
        }

        // CREATE TICKET
        Ticket ticket = new Ticket();

        ticket.setPassenger(passenger);

        ticket.setSchedule(schedule);

        ticket.setSeatNumber(
                request.getSeatNumber()
        );

        ticket.setBookingTime(
                LocalDateTime.now()
        );

        // PRICE FROM ROUTE
        ticket.setAmountPaid(
                schedule.getRoute().getPrice()
        );

        ticket.setBookingStatus(
                "CONFIRMED"
        );

        // SAVE TICKET
        Ticket savedTicket =
                ticketRepository.save(ticket);

        // SMS MESSAGE
        String message =

                "MOVIA TICKET CONFIRMED\n\n"

                        + "Ticket Code: "
                        + savedTicket.getTicketCode()
                        + "\n\n"

                        + "Route: "
                        + schedule.getRoute()
                        .getDepartureLocation()
                        + " → "
                        + schedule.getRoute()
                        .getDestinationLocation()
                        + "\n"

                        + "Bus: "
                        + schedule.getBus()
                        .getPlateNumber()
                        + "\n"

                        + "Driver: "
                        + schedule.getBus()
                        .getDriver()
                        .getFirstName()
                        + " "
                        + schedule.getBus()
                        .getDriver()
                        .getLastName()
                        + "\n"

                        + "Seat Number: "
                        + savedTicket.getSeatNumber()
                        + "\n"

                        + "Departure Time: "
                        + schedule.getDepartureTime()
                        + "\n"

                        + "Amount Paid: "
                        + savedTicket.getAmountPaid()
                        + " RWF";

        // SEND SMS
        smsService.sendSms(
                passenger.getPhoneNumber(),
                message
        );

        return savedTicket;
    }

    public List<Ticket> getPassengerTickets(
            Long passengerId
    ) {

        return ticketRepository.findByPassengerId(
                passengerId
        );
    }
}