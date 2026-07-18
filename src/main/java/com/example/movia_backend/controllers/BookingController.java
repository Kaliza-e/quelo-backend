package com.example.movia_backend.controllers;

import com.example.movia_backend.dto.BookingRequest;
import com.example.movia_backend.models.Booking;
import com.example.movia_backend.models.Ticket;
import com.example.movia_backend.service.BookingService;
import com.example.movia_backend.service.TicketService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    @Autowired
    private BookingService bookingService;

    @Autowired
    private TicketService ticketService;

    @PostMapping
    public Ticket createBooking(
            @RequestBody BookingRequest request) {

        return ticketService.bookTicket(request);
    }

    @GetMapping("/passenger/{passengerId}")
    public List<Ticket> getPassengerBookings(@PathVariable Long passengerId) {
        return ticketService.getPassengerTickets(passengerId);
    }

    @DeleteMapping("/{ticketId}/cancel")
    public void cancelTicket(@PathVariable Long ticketId, @RequestParam Long userId) {
        ticketService.cancelTicket(ticketId, userId);
    }
}