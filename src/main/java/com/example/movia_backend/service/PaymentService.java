package com.example.movia_backend.service;

import com.example.movia_backend.dto.PaymentRequest;
import com.example.movia_backend.models.Payment;
import com.example.movia_backend.models.User;

import com.example.movia_backend.repository.PaymentRepository;
import com.example.movia_backend.repository.UserRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class PaymentService {

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private UserRepository userRepository;

    public Payment processPayment(
            PaymentRequest request
    ) {

        User passenger = userRepository.findById(
                request.getPassengerId()
        ).orElseThrow(() ->
                new RuntimeException(
                        "Passenger not found"
                )
        );

        Payment payment = new Payment();

        payment.setPassenger(passenger);

        payment.setAmount(request.getAmount());

        payment.setPaymentMethod(
                request.getPaymentMethod()
        );

        /*
            SIMULATED PAYMENT SUCCESS
         */

        payment.setStatus("SUCCESS");

        return paymentRepository.save(payment);
    }
}