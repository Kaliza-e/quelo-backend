package com.example.movia_backend.dto;

public class BookingRequest {

    private Long passengerId;

    private Long scheduleId;

    private Integer seatNumber;

    public BookingRequest() {
    }

    public Long getPassengerId() {
        return passengerId;
    }

    public Long getScheduleId() {
        return scheduleId;
    }

    public Integer getSeatNumber() {
        return seatNumber;
    }
}