package com.example.movia_backend.repository;

import com.example.movia_backend.models.Ticket;
import com.example.movia_backend.models.Schedule;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface TicketRepository extends JpaRepository<Ticket, Long> {

    List<Ticket> findBySchedule(Schedule schedule);

    List<Ticket> findByPassengerId(Long passengerId);

    @Query("SELECT COUNT(t) FROM Ticket t WHERE t.schedule = :schedule AND t.bookingStatus IN ('CONFIRMED', 'PAID')")
    long countActiveBySchedule(@Param("schedule") Schedule schedule);

    @Query("SELECT CASE WHEN COUNT(t) > 0 THEN true ELSE false END FROM Ticket t " +
            "WHERE t.schedule = :schedule AND t.seatNumber = :seatNumber AND t.bookingStatus IN ('CONFIRMED', 'PAID')")
    boolean existsActiveByScheduleAndSeatNumber(
            @Param("schedule") Schedule schedule,
            @Param("seatNumber") Integer seatNumber
    );

    @Query("SELECT t FROM Ticket t WHERE t.bookingStatus IN ('CONFIRMED', 'PAID') ORDER BY t.bookingTime DESC")
    List<Ticket> findAllActiveTickets();

    @Query("SELECT t FROM Ticket t WHERE t.bookingStatus=:status")
    List<Ticket> findTicketByBookingStatus(@Param("status") String status);

    @Query(value = "SELECT * FROM tickets WHERE booking_status = :status", nativeQuery = true)
    List<Ticket> findTicketsNative(@Param("status") String status);
}
