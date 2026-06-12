package com.example.movia_backend.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;

public class BookingRequest {

    @JsonProperty("userId")
    @JsonAlias("passengerId")
    private Long userId;

    private Long scheduleId;

    private Integer seatNumber;

    private Integer reminderMinutesBeforeDeparture;
    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public void setPassengerId(Long passengerId) {
        this.userId = passengerId;
    }

    public Long getScheduleId() {
        return scheduleId;
    }

    public void setScheduleId(Long scheduleId) {
        this.scheduleId = scheduleId;
    }

    public Integer getSeatNumber() {
        return seatNumber;
    }

    public void setSeatNumber(Integer seatNumber) {
        this.seatNumber = seatNumber;
    }

    public Long getPassengerId() {
        return userId;
    }

    public Integer getReminderMinutesBeforeDeparture() {
        return reminderMinutesBeforeDeparture;
    }

    public void setReminderMinutesBeforeDeparture(Integer reminderMinutesBeforeDeparture) {
        this.reminderMinutesBeforeDeparture = reminderMinutesBeforeDeparture;
    }
}
