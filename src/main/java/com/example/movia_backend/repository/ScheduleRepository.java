package com.example.movia_backend.repository;

import com.example.movia_backend.models.Schedule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;

public interface ScheduleRepository extends JpaRepository<Schedule, Long> {

    List<Schedule> findByRoute_DepartureLocationAndRoute_DestinationLocation(
            String departureLocation,
            String destinationLocation);

    List<Schedule> findByDepartureTimeAfter(LocalDateTime time);

    List<Schedule> findByRoute_Id(Long routeId);

    List<Schedule> findByDriver_Id(Long driverId);

    @Query("""
            SELECT s FROM Schedule s
            WHERE s.bus.id = :busId
            """)
    List<Schedule> getBusSchedules(@Param("busId") Long busId);

    @Query(value = """
            SELECT * FROM schedules
            ORDER BY departure_time ASC
            """, nativeQuery = true)
    List<Schedule> getSchedulesOrdered();

    @Query(value = """
            SELECT seat_number FROM tickets
            WHERE schedule_id = :scheduleId
            AND booking_status IN ('CONFIRMED', 'PAID')
            """, nativeQuery = true)
    List<Integer> findBookedSeatsByScheduleId(@Param("scheduleId") Long scheduleId);

    List<Schedule> findByAvailableSeatsGreaterThan(Integer availableSeats);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM Schedule s WHERE s.id = :id")
    Optional<Schedule> findByIdWithPessimisticWriteLock(@Param("id") Long id);
}