package com.example.movia_backend.service;

import com.example.movia_backend.models.Booking;
import com.example.movia_backend.models.Schedule;
import com.example.movia_backend.models.User;
import com.example.movia_backend.repository.BookingRepository;
import com.example.movia_backend.repository.ScheduleRepository;
import com.example.movia_backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class BookingService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private ScheduleRepository scheduleRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private NotificationScheduler notificationScheduler;

    public Booking createBooking(
            Long userId,
            Long scheduleId,
            Integer seatNumber,
            Integer reminderMinutesBeforeDeparture) {

        User passenger = userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        Schedule schedule = scheduleRepository.findById(scheduleId)
                .orElseThrow(() ->
                        new RuntimeException("Schedule not found"));

        Booking booking = new Booking();

        booking.setPassenger(passenger);
        booking.setSchedule(schedule);
        booking.setSeatNumber(seatNumber);
        booking.setBookingTime(LocalDateTime.now());
        booking.setReminderMinutesBeforeDeparture(
                reminderMinutesBeforeDeparture
        );
        Booking savedBooking =
                bookingRepository.save(booking);

        notificationScheduler.scheduleReminder(savedBooking);

        return savedBooking;
    }
}