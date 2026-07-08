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

    public void sendTemplatedSms(String phoneNumber, String templateName, java.util.Map<String, String> placeholders) {
        try {
            org.springframework.core.io.ClassPathResource resource = new org.springframework.core.io.ClassPathResource("templates/sms/" + templateName + ".txt");
            byte[] bytes = org.springframework.util.FileCopyUtils.copyToByteArray(resource.getInputStream());
            String message = new String(bytes, java.nio.charset.StandardCharsets.UTF_8);

            for (java.util.Map.Entry<String, String> entry : placeholders.entrySet()) {
                message = message.replace("{" + entry.getKey() + "}", entry.getValue());
            }

            sendSms(phoneNumber, message);
        } catch (java.io.IOException e) {
            System.err.println("Failed to load SMS template: " + templateName);
            e.printStackTrace();
        }
    }
}
