package com.example.movia_backend.exception;

import org.springframework.http.HttpStatus;

public class BookingException extends RuntimeException {
    
    private HttpStatus status;

    public BookingException(String message) {
        super(message);
        this.status = HttpStatus.BAD_REQUEST;
    }

    public BookingException(String message, HttpStatus status) {
        super(message);
        this.status = status;
    }

    public HttpStatus getStatus() {
        return status;
    }
}
