package com.example.movia_backend.service;

import com.example.movia_backend.models.Notification;
import com.example.movia_backend.models.User;
import com.example.movia_backend.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class NotificationService {

    @Autowired
    private NotificationRepository notificationRepository;

    public void createNotification(
            User user,
            String message) {

        Notification notification =
                new Notification();

        notification.setUser(user);
        notification.setMessage(message);
        notification.setType("REMINDER");

        notificationRepository.save(notification);

        System.out.println("Notification created: "
                + message);
    }
}