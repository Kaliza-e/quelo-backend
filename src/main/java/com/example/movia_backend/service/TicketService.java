package com.example.movia_backend.service;

import com.example.movia_backend.dto.BookingRequest;
import com.example.movia_backend.exception.BookingException;
import com.example.movia_backend.exception.ResourceNotFoundException;
import com.example.movia_backend.models.Schedule;
import com.example.movia_backend.models.Ticket;
import com.example.movia_backend.models.User;
import com.example.movia_backend.models.BookingSource;
import com.example.movia_backend.models.PaymentStatus;
import com.example.movia_backend.models.TicketStatus;
import com.example.movia_backend.repository.ScheduleRepository;
import com.example.movia_backend.repository.TicketRepository;
import com.example.movia_backend.repository.UserRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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

    @Transactional
    public Ticket bookTicket(BookingRequest request) {
        if (request.getPassengerId() == null) {
            throw new BookingException("Passenger not found", HttpStatus.BAD_REQUEST);
        }
        if (request.getScheduleId() == null) {
            throw new BookingException("Schedule not found", HttpStatus.BAD_REQUEST);
        }
        if (request.getSeatNumber() == null || request.getSeatNumber() < 1) {
            throw new BookingException("Invalid seat number", HttpStatus.BAD_REQUEST);
        }

        User passenger = userRepository.findById(request.getPassengerId())
                .orElseThrow(() -> new ResourceNotFoundException("Passenger not found"));

        Schedule schedule = scheduleRepository.findById(request.getScheduleId())
                .orElseThrow(() -> new ResourceNotFoundException("Schedule not found"));

        if (schedule.getBus() == null) {
            throw new BookingException("Schedule has no bus assigned", HttpStatus.BAD_REQUEST);
        }

        boolean seatTaken = ticketRepository.existsActiveByScheduleAndSeatNumber(
                schedule,
                request.getSeatNumber()
        );

        if (seatTaken) {
            throw new BookingException("Seat already booked", HttpStatus.CONFLICT);
        }

        long bookedSeats = ticketRepository.countActiveBySchedule(schedule);
        Integer busCapacity = schedule.getBus().getCapacity();

        if (bookedSeats >= busCapacity) {
            throw new BookingException("Bus is fully booked", HttpStatus.CONFLICT);
        }

        Ticket ticket = new Ticket();
        ticket.setPassenger(passenger);
        ticket.setSchedule(schedule);
        ticket.setSeatNumber(request.getSeatNumber());
        ticket.setBookingTime(LocalDateTime.now());
        ticket.setAmountPaid(schedule.getRoute().getPrice());
        ticket.setBookingStatus("CONFIRMED");
        ticket.setBookingSource(BookingSource.WEB); // Default to WEB if not set otherwise
        ticket.setFare(schedule.getRoute().getPrice());
        ticket.setPaymentStatus(PaymentStatus.PENDING);
        ticket.setStatus(TicketStatus.CONFIRMED);

        Ticket savedTicket = ticketRepository.save(ticket);

        String qrData = "TICKET:" + savedTicket.getId();
        String qrCode = qrService.generateQR(qrData);
        savedTicket.setQrCode(qrCode);
        ticketRepository.save(savedTicket);

        java.util.Map<String, String> placeholders = new java.util.HashMap<>();
        placeholders.put("ticketCode", savedTicket.getTicketCode());
        if (schedule.getRoute() != null) {
            placeholders.put("routeName", schedule.getRoute().getDepartureLocation() + "-" + schedule.getRoute().getDestinationLocation());
        } else {
            placeholders.put("routeName", "N/A");
        }
        placeholders.put("date", schedule.getDepartureTime() != null ? schedule.getDepartureTime().toString() : "N/A");
        placeholders.put("seatNumber", String.valueOf(request.getSeatNumber()));
        
        smsService.sendTemplatedSms(passenger.getPhoneNumber(), "booking_confirmation", placeholders);

        return savedTicket;
    }

    public List<Ticket> getPassengerTickets(Long passengerId) {
        return ticketRepository.findByPassengerId(passengerId);
    }

    public List<Ticket> getAllTickets() {
        return ticketRepository.findAll();
    }

    @Transactional
    public void cancelTicket(Long ticketId, Long userId) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket not found"));

        if (!ticket.getPassenger().getId().equals(userId)) {
            throw new BookingException("You can only cancel your own tickets", HttpStatus.FORBIDDEN);
        }

        String status = ticket.getBookingStatus();
        if ("CANCELLED".equals(status)) {
            throw new BookingException("Ticket is already cancelled", HttpStatus.CONFLICT);
        }
        if (!"CONFIRMED".equals(status) && !"PAID".equals(status)) {
            throw new BookingException("Ticket cannot be cancelled", HttpStatus.CONFLICT);
        }

        if (ticket.getSchedule() != null
                && ticket.getSchedule().getDepartureTime() != null
                && ticket.getSchedule().getDepartureTime().isBefore(LocalDateTime.now())) {
            throw new BookingException("Cannot cancel a ticket for a departed trip", HttpStatus.CONFLICT);
        }

        ticket.setBookingStatus("CANCELLED");
        ticket.setStatus(TicketStatus.CANCELLED);
        ticket.setSeatNumber(null);
        ticketRepository.save(ticket);
        
        java.util.Map<String, String> placeholders = new java.util.HashMap<>();
        placeholders.put("ticketCode", ticket.getTicketCode());
        smsService.sendTemplatedSms(ticket.getPassenger().getPhoneNumber(), "cancellation", placeholders);
    }
}
