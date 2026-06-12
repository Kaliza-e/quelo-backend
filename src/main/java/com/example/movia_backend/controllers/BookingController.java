package com.example.movia_backend.controllers;

import com.example.movia_backend.dto.BookingRequest;
import com.example.movia_backend.models.Booking;
import com.example.movia_backend.service.BookingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    @Autowired
    private BookingService bookingService;

    @PostMapping
    public Booking createBooking(
            @RequestBody BookingRequest request) {

        return bookingService.createBooking(
                request.getUserId(),
                request.getScheduleId(),
                request.getSeatNumber(),
                request.getReminderMinutesBeforeDeparture()
        );
    }
}