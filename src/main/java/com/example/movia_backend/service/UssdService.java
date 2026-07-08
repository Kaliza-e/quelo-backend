package com.example.movia_backend.service;

import com.example.movia_backend.dto.UssdRequestDto;
import com.example.movia_backend.dto.UssdResponseDto;
import com.example.movia_backend.models.UssdSession;
import com.example.movia_backend.models.UssdStep;
import com.example.movia_backend.repository.UssdSessionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class UssdService {

    @Autowired
    private UssdSessionRepository ussdSessionRepository;

    public UssdResponseDto processRequest(UssdRequestDto request) {
        String sessionId = request.getSessionId();
        String phoneNumber = request.getPhoneNumber();
        String text = request.getText();

        UssdSession session = ussdSessionRepository.findById(sessionId).orElse(null);

        if (session == null || text == null || text.isEmpty()) {
            session = new UssdSession(sessionId, phoneNumber, UssdStep.MAIN_MENU);
            ussdSessionRepository.save(session);
            return new UssdResponseDto("CON Welcome to Movia\n1. Book Ticket\n2. View Schedule\n3. My Ticket\n4. Cancel Ticket");
        }

        // Split text by * to get the latest input if it's a concatenated string from the gateway
        String[] inputArray = text.split("\\*");
        String currentInput = inputArray[inputArray.length - 1];

        String responseMessage = "";

        switch (session.getCurrentStep()) {
            case MAIN_MENU:
                responseMessage = handleMainMenu(session, currentInput);
                break;
            case BOOK_ROUTE:
                responseMessage = handleBookRoute(session, currentInput);
                break;
            case SELECT_SCHEDULE:
                responseMessage = handleSelectSchedule(session, currentInput);
                break;
            case SELECT_SEAT:
                responseMessage = handleSelectSeat(session, currentInput);
                break;
            case CONFIRM:
                responseMessage = handleConfirm(session, currentInput);
                break;
            case PAYMENT:
                responseMessage = handlePayment(session, currentInput);
                break;
            case STATUS:
                responseMessage = handleStatus(session, currentInput);
                break;
            case CANCEL:
                responseMessage = handleCancel(session, currentInput);
                break;
            default:
                responseMessage = "END Invalid session state.";
                break;
        }

        session.setLastUpdated(LocalDateTime.now());
        ussdSessionRepository.save(session);

        return new UssdResponseDto(responseMessage);
    }

    private String handleMainMenu(UssdSession session, String input) {
        switch (input) {
            case "1":
                session.setCurrentStep(UssdStep.BOOK_ROUTE);
                return "CON Enter route (e.g Kigali-Huye)";
            case "2":
                return "END Available routes:\n1. Kigali-Huye\n2. Kigali-Musanze";
            case "3":
                session.setCurrentStep(UssdStep.STATUS);
                return "CON Enter your ticket number:";
            case "4":
                session.setCurrentStep(UssdStep.CANCEL);
                return "CON Enter ticket number to cancel:";
            default:
                return "END Invalid choice. Please try again.";
        }
    }

    private String handleBookRoute(UssdSession session, String input) {
        session.getTempData().put("route", input);
        session.setCurrentStep(UssdStep.SELECT_SCHEDULE);
        return "CON Select travel date (YYYY-MM-DD):";
    }

    private String handleSelectSchedule(UssdSession session, String input) {
        session.getTempData().put("date", input);
        session.setCurrentStep(UssdStep.SELECT_SEAT);
        return "CON Enter number of seats to book:";
    }

    private String handleSelectSeat(UssdSession session, String input) {
        session.getTempData().put("seats", input);
        session.setCurrentStep(UssdStep.CONFIRM);
        String route = session.getTempData().get("route");
        String date = session.getTempData().get("date");
        return "CON Confirm booking for " + input + " seats on " + route + " for " + date + "?\n1. Yes\n2. No";
    }

    private String handleConfirm(UssdSession session, String input) {
        if ("1".equals(input)) {
            session.setCurrentStep(UssdStep.PAYMENT);
            return "CON Please authorize payment of RWF 5000 on your mobile money.\nEnter MoMo PIN to proceed or 0 to cancel:";
        } else {
            return "END Booking cancelled. Thank you for using Movia.";
        }
    }

    private String handlePayment(UssdSession session, String input) {
        if ("0".equals(input)) {
            return "END Payment cancelled.";
        }
        // In a real scenario, this is where we'd initiate Mobile Money push or wait for callback.
        // For simulation, we assume success.
        return "END Payment received. Your ticket number is MOV-" + (int)(Math.random() * 10000) + ". You will receive an SMS shortly.";
    }

    private String handleStatus(UssdSession session, String input) {
        return "END Ticket " + input + " is confirmed for Kigali-Huye on 2026-07-10.";
    }

    private String handleCancel(UssdSession session, String input) {
        return "END Ticket " + input + " has been successfully cancelled.";
    }
}