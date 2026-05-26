package com.example.movia_backend.service;

import org.springframework.stereotype.Service;

@Service
public class UssdService {

    public String processRequest(String text) {

        if (text == null || text.isEmpty()) {
            return "CON Welcome to Movia\n1. Book Ticket\n2. View Schedule";
        }

        if (text.equals("1")) {
            return "CON Enter route (e.g Kigali-Huye)";
        }

        if (text.equals("2")) {
            return "END Kigali-Huye\nKigali-Musanze\nKigali-Rubavu";
        }

        return "END Invalid option";
    }
}