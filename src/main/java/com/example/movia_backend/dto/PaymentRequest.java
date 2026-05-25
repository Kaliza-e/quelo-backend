package com.example.movia_backend.dto;

public class PaymentRequest {

    private Long passengerId;

    private Double amount;

    private String paymentMethod;

    public PaymentRequest() {
    }

    public Long getPassengerId() {
        return passengerId;
    }

    public Double getAmount() {
        return amount;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }
}