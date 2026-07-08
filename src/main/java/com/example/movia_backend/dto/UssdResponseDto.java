package com.example.movia_backend.dto;

public class UssdResponseDto {
    private String responseMessage;

    public UssdResponseDto() {
    }

    public UssdResponseDto(String responseMessage) {
        this.responseMessage = responseMessage;
    }

    public String getResponseMessage() {
        return responseMessage;
    }

    public void setResponseMessage(String responseMessage) {
        this.responseMessage = responseMessage;
    }
}
