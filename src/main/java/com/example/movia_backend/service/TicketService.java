package com.example.movia_backend.services;

import com.example.movia_backend.dto.BookingRequest;
import com.example.movia_backend.models.Schedule;
import com.example.movia_backend.models.Ticket;
import com.example.movia_backend.models.User;

import com.example.movia_backend.repository.ScheduleRepository;
import com.example.movia_backend.repository.TicketRepository;
import com.example.movia_backend.repository.UserRepository;

import com.example.movia_backend.service.SmsService;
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

        User passenger = userRepository.findById(
                request.getPassengerId()
        ).orElseThrow(() ->
                new RuntimeException("Passenger not found")
        );

        Schedule schedule = scheduleRepository.findById(
                request.getScheduleId()
        ).orElseThrow(() ->
                new RuntimeException("Schedule not found")
        );

        Integer bookedSeats = ticketRepository
                .countBySchedule(schedule);

        Integer busCapacity =
                schedule.getBus().getCapacity();

        if (bookedSeats >= busCapacity) {
            throw new RuntimeException(
                    "Bus is fully booked"
            );
        }

        Ticket ticket = new Ticket();

        ticket.setPassenger(passenger);
        ticket.setSchedule(schedule);
        ticket.setSeatNumber(request.getSeatNumber());
        ticket.setBookingTime(LocalDateTime.now());
        ticket.setAmountPaid(
                schedule.getRoute().getPrice()
        );

        ticket.setBookingStatus("CONFIRMED");
        return ticketRepository.save(ticket);
    }

    public List<Ticket> getPassengerTickets(
            Long passengerId
    ) {

        return ticketRepository.findByPassengerId(
                passengerId
        );
    }
}