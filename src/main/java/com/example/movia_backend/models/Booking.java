package com.example.movia_backend.models;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name="bookings")
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Integer seatNumber;

    private LocalDateTime bookingTime;

    @ManyToOne
    private User passenger;

    @ManyToOne
    private Schedule schedule;

    private Integer reminderMinutesBeforeDeparture;


    public Long getId() {
        return id;
    }

    public Integer getSeatNumber() {
        return seatNumber;
    }

    public void setSeatNumber(Integer seatNumber) {
        this.seatNumber = seatNumber;
    }

    public LocalDateTime getBookingTime() {
        return bookingTime;
    }

    public void setBookingTime(LocalDateTime bookingTime) {
        this.bookingTime = bookingTime;
    }

    public User getPassenger() {
        return passenger;
    }

    public void setPassenger(User passenger) {
        this.passenger = passenger;
    }

    public Schedule getSchedule() {
        return schedule;
    }

    public void setSchedule(Schedule schedule) {
        this.schedule = schedule;
    }
    public Integer getReminderMinutesBeforeDeparture() {
        return reminderMinutesBeforeDeparture;
    }

    public void setReminderMinutesBeforeDeparture(Integer reminderMinutesBeforeDeparture) {
        this.reminderMinutesBeforeDeparture = reminderMinutesBeforeDeparture;
    }
}