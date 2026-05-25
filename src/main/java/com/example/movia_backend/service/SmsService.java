package com.example.movia_backend.service;

import org.springframework.stereotype.Service;

@Service
public class SmsService {

    public void sendSms(
            String phoneNumber,
            String message
    ) {

        System.out.println("================================");

        System.out.println("SMS SENT");

        System.out.println("TO: " + phoneNumber);

        System.out.println("MESSAGE: ");

        System.out.println(message);

        System.out.println("================================");
    }
}
