package com.example.movia_backend.dto;

public class UssdRequestDto {
    private String sessionId;
    private String phoneNumber;
    private String text;

    public UssdRequestDto() {
    }

    public UssdRequestDto(String sessionId, String phoneNumber, String text) {
        this.sessionId = sessionId;
        this.phoneNumber = phoneNumber;
        this.text = text;
    }

    public String getSessionId() {
        return sessionId;
    }

    public void setSessionId(String sessionId) {
        this.sessionId = sessionId;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }

    public String getText() {
        return text;
    }

    public void setText(String text) {
        this.text = text;
    }
}
