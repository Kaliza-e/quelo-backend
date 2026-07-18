package com.example.movia_backend.service;

import com.example.movia_backend.models.Booking;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.TaskScheduler;
import org.springframework.stereotype.Service;

import java.sql.Timestamp;
import java.time.LocalDateTime;

@Service
public class NotificationScheduler {

    @Autowired
    private TaskScheduler taskScheduler;

    @Autowired
    private NotificationService notificationService;

    public void scheduleReminder(
            Booking booking) {

        LocalDateTime departureTime =
                booking.getSchedule()
                        .getDepartureTime();

        LocalDateTime reminderTime =
                departureTime.minusMinutes(booking.getReminderMinutesBeforeDeparture());

        if(reminderTime.isBefore(LocalDateTime.now())) {
            return;
        }

        taskScheduler.schedule(
    () -> {
        System.out.println("🚀 REMINDER TRIGGERED for booking ID: " + booking.getId());

        String message =
            "Dear " + booking.getPassenger().getFirstName()
            + ", your bus will depart soon.";

        notificationService.createNotification(
            booking.getPassenger(),
            message,
            "REMINDER"
        );
    },
    Timestamp.valueOf(reminderTime)
   );

    }
}