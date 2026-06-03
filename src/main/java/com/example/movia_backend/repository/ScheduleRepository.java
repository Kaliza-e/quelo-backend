package com.example.movia_backend.repository;

import com.example.movia_backend.models.Schedule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDateTime;
import java.util.List;

public interface ScheduleRepository extends JpaRepository<Schedule, Long> {
        List<Schedule> findByRoute_DepartureLocationAndRoute_DestinationLocation(
                        String departureLocation,
                        String destinationLocation);

        List<Schedule> findByDepartureTimeAfter(
                        LocalDateTime time);

        List<Schedule> findByRoute_Id(Long routeId);

        // JPQL
        @Query("""
                            SELECT s FROM Schedule s
                            WHERE s.bus.id = :busId
                        """)
        List<Schedule> getBusSchedules(Long busId);

        List<Schedule> findByBus_Driver_Id(Long driverId);

        // NATIVE
        @Query(value = """
                        SELECT * FROM schedules
                        ORDER BY departure_time ASC
                        """, nativeQuery = true)
        List<Schedule> getSchedulesOrdered();

        @Query(value = "SELECT seat_number FROM tickets WHERE schedule_id = :scheduleId", nativeQuery = true)
        List<Integer> findBookedSeatsByScheduleId(Long scheduleId);
}
