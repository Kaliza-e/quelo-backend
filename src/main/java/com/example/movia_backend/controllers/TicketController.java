package com.example.movia_backend.controllers;

import com.example.movia_backend.dto.BookingRequest;
import com.example.movia_backend.models.Ticket;
import com.example.movia_backend.services.TicketService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tickets")
public class TicketController {

    @Autowired
    private TicketService ticketService;

    @PostMapping("/book")
    public Ticket bookTicket(
            @RequestBody BookingRequest request
    ) {

        return ticketService.bookTicket(request);
    }

    @GetMapping("/passenger/{id}")
    public List<Ticket> getPassengerTickets(
            @PathVariable Long id
    ) {

        return ticketService.getPassengerTickets(id);
    }
}