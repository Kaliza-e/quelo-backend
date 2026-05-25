package com.example.movia_backend.controllers;

import com.example.movia_backend.dto.PaymentRequest;
import com.example.movia_backend.models.Payment;
import com.example.movia_backend.service.PaymentService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    @PostMapping
    public Payment makePayment(
            @RequestBody PaymentRequest request
    ) {

        return paymentService.processPayment(
                request
        );
    }
}