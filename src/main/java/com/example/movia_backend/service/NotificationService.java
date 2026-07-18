package com.example.movia_backend.service;

import com.example.movia_backend.models.Notification;
import com.example.movia_backend.models.Ticket;
import com.example.movia_backend.models.User;
import com.example.movia_backend.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class NotificationService {

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private SmsService smsService;

    public void createNotification(
            User user,
            String message,
            String type) {

        Notification notification =
                new Notification();

        notification.setUser(user);
        notification.setMessage(message);
        notification.setType(type);
        notification.setCreatedAt(LocalDateTime.now());

        notificationRepository.save(notification);

        System.out.println("Notification created: "
                + message);

        // Also send SMS if user has phone number
        if (user.getPhoneNumber() != null && !user.getPhoneNumber().isEmpty()) {
            java.util.Map<String, String> placeholders = new java.util.HashMap<>();
            placeholders.put("message", message);
            smsService.sendTemplatedSms(user.getPhoneNumber(), "general_notification", placeholders);
        }
    }

    public void createBusDepartureReminder(Ticket ticket) {
        User passenger = ticket.getPassenger();
        String message = String.format(
            "REMINDER: Your bus %s to %s departs at %s. Ticket: %s",
            ticket.getSchedule().getBus().getPlateNumber(),
            ticket.getSchedule().getRoute().getDestinationLocation(),
            ticket.getSchedule().getDepartureTime(),
            ticket.getTicketCode()
        );
        createNotification(passenger, message, "DEPARTURE_REMINDER");
    }

    public void createBusCancellationNotification(Ticket ticket) {
        User passenger = ticket.getPassenger();
        String message = String.format(
            "CANCELLATION: Your bus %s to %s scheduled for %s has been cancelled. Ticket: %s",
            ticket.getSchedule().getBus().getPlateNumber(),
            ticket.getSchedule().getRoute().getDestinationLocation(),
            ticket.getSchedule().getDepartureTime(),
            ticket.getTicketCode()
        );
        createNotification(passenger, message, "CANCELLATION");
    }

    public List<Notification> getUserNotifications(Long userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public void markAsRead(Long notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification not found"));
        notification.setRead(true);
        notificationRepository.save(notification);
    }
}