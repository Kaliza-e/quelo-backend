package com.example.movia_backend.repository;

import com.example.movia_backend.models.Ticket;
import com.example.movia_backend.models.Schedule;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TicketRepository
        extends JpaRepository<Ticket, Long> {

    // Find tickets for a schedule
    List<Ticket> findBySchedule(Schedule schedule);

    // Count booked seats in a schedule
    Integer countBySchedule(Schedule schedule);

    // Find passenger tickets
    List<Ticket> findByPassengerId(Long passengerId);

    // Check if seat already exists
    boolean existsByScheduleAndSeatNumber(
            Schedule schedule,
            Integer seatNumber
    );
}