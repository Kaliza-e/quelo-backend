package com.example.movia_backend.controllers;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ussd")
public class UssdController {

    @PostMapping
    public String handleUssd(
            @RequestParam String sessionId,
            @RequestParam String phoneNumber,
            @RequestParam String text
    ) {

        if (text == null || text.isEmpty()) {
            return "CON Welcome to Movia\n1. Book Ticket\n2. View Schedule\n3. My Ticket";
        }

        switch (text) {

            case "1":
                return "CON Enter route (e.g Kigali-Huye)";

            case "2":
                return "END Available routes:\n1. Kigali-Huye\n2. Kigali-Musanze";

            case "3":
                return "CON Enter ticket ID";

            default:
                return processBookingFlow(text);
        }
    }

    private String processBookingFlow(String text) {

        if (text.contains("-")) {
            return "CON Enter travel date (YYYY-MM-DD)";
        }

        return "END Thank you for using Movia";
    }
}