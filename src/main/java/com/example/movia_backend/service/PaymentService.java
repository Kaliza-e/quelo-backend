package com.example.movia_backend.service;

import com.example.movia_backend.dto.PaymentRequest;
import com.example.movia_backend.models.*;
import com.example.movia_backend.repository.*;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class PaymentService {

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private TicketRepository ticketRepository;

    public Payment makePayment(PaymentRequest request) {

        Ticket ticket = ticketRepository.findById(request.getTicketId())
                .orElseThrow(() -> new RuntimeException("Ticket not found"));

        // 🚨 Check if already paid
        if ("PAID".equals(ticket.getBookingStatus())) {
            throw new RuntimeException("Ticket already paid");
        }

        Payment payment = new Payment();

        payment.setTicket(ticket);
        payment.setPassenger(ticket.getPassenger());
        payment.setAmount(ticket.getAmountPaid());
        payment.setMethod(request.getMethod());
        payment.setStatus("PAID"); // simulate success
        payment.setPaymentTime(LocalDateTime.now());

        Payment savedPayment = paymentRepository.save(payment);

        // 🚍 Update ticket status
        ticket.setBookingStatus("PAID");
        ticketRepository.save(ticket);

        return savedPayment;
    }
}