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
    private QRService qrService;

    @Autowired
    private TicketRepository ticketRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ScheduleRepository scheduleRepository;

    public Ticket bookTicket(BookingRequest request) {

        User passenger = userRepository.findById(request.getPassengerId())
                .orElseThrow(() -> new RuntimeException("Passenger not found"));

        Schedule schedule = scheduleRepository.findById(request.getScheduleId())
                .orElseThrow(() -> new RuntimeException("Schedule not found"));

        // CHECK IF SEAT IS ALREADY TAKEN
        boolean seatTaken = ticketRepository
                .existsByScheduleAndSeatNumber(
                        schedule,
                        request.getSeatNumber()
                );

        if (seatTaken) {
            throw new RuntimeException(
                    "Seat already booked"
            );
        }

        // CHECK BUS CAPACITY
        Integer bookedSeats =
                ticketRepository.countBySchedule(schedule);

        Integer busCapacity =
                schedule.getBus().getCapacity();

        if (bookedSeats >= busCapacity) {
            throw new RuntimeException(
                    "Bus is fully booked"
            );
        }

        // CREATE TICKET
        Ticket ticket = new Ticket();

        ticket.setPassenger(passenger);
        ticket.setSchedule(schedule);
        ticket.setSeatNumber(request.getSeatNumber());
        ticket.setBookingTime(LocalDateTime.now());
        ticket.setAmountPaid(
                schedule.getRoute().getPrice()
        );

        ticket.setBookingStatus("CONFIRMED");

        // SAVE TICKET
        Ticket savedTicket =
                ticketRepository.save(ticket);

        // GENERATE QR CODE
        String qrData =
                "TICKET:" + savedTicket.getId();

        String qrCode =
                qrService.generateQR(qrData);

        savedTicket.setQrCode(qrCode);

        // SAVE AGAIN WITH QR
        ticketRepository.save(savedTicket);

        // SEND SMS
        smsService.sendSms(
                passenger.getPhoneNumber(),
                "Ticket confirmed!\n" +
                        "Seat: " + request.getSeatNumber() +
                        "\nBus: " + schedule.getBus().getPlateNumber()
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

    public void cancelTicket(Long ticketId, Long userId) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new RuntimeException("Ticket not found"));

        // Check if ticket belongs to user or user is admin
        if (!ticket.getPassenger().getId().equals(userId)) {
            throw new RuntimeException("You can only cancel your own tickets");
        }

        // Check if ticket can be cancelled (e.g., not already used or expired)
        if (!"CONFIRMED".equals(ticket.getBookingStatus())) {
            throw new RuntimeException("Ticket cannot be cancelled");
        }

        ticket.setBookingStatus("CANCELLED");
        ticketRepository.save(ticket);
    }
}