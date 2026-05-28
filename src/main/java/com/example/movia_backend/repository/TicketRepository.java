package com.example.movia_backend.repository;

import com.example.movia_backend.models.Ticket;
import com.example.movia_backend.models.Schedule;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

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

    @Query("SELECT t FROM Ticket t WHERE t.bookingStatus=:status")
    List<Ticket>findTicketByBookingStatus(
            @Param("status") String status
    );
    @Query(
            value = "SELECT * FROM tickets WHERE booking_status = :status",
            nativeQuery = true
    )
    List<Ticket> findTicketsNative(
            @Param("status") String status
    );
}