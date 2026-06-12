package com.example.movia_backend.controllers;

import com.example.movia_backend.dto.BookingRequest;
import com.example.movia_backend.models.Ticket;
import com.example.movia_backend.security.UserPrincipal;
import com.example.movia_backend.service.TicketService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tickets")
public class TicketController {

    @Autowired
    private TicketService ticketService;

    @PostMapping("/book")
    @PreAuthorize("hasAnyRole('PASSENGER', 'ADMIN')")
    public Ticket bookTicket(
            @RequestBody BookingRequest request) {

        return ticketService.bookTicket(request);
    }

    @GetMapping("/my-tickets")
    @PreAuthorize("hasAnyRole('PASSENGER', 'ADMIN')")
    public List<Ticket> getMyTickets(@AuthenticationPrincipal UserPrincipal user) {
        return ticketService.getPassengerTickets(user.getId());
    }

    @GetMapping("/passenger/{id}")
    @PreAuthorize("hasAnyRole('PASSENGER', 'ADMIN')")
    public List<Ticket> getPassengerTickets(
            @PathVariable Long id) {

        return ticketService.getPassengerTickets(id);
    }

    @GetMapping("/user/{id}")
    @PreAuthorize("hasAnyRole('PASSENGER', 'ADMIN')")
    public List<Ticket> getUserTickets(@PathVariable Long id) {
        return ticketService.getPassengerTickets(id);
    }

    @DeleteMapping("/cancel/{ticketId}")
    @PreAuthorize("hasAnyRole('PASSENGER', 'ADMIN')")
    public void cancelTicket(
            @PathVariable Long ticketId,
            @AuthenticationPrincipal UserPrincipal user) {
        ticketService.cancelTicket(ticketId, user.getId());
    }
}