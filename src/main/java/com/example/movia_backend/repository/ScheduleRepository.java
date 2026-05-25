package com.example.movia_backend.repository;

import com.example.movia_backend.models.Schedule;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ScheduleRepository extends JpaRepository<Schedule,Long> {
    List<Schedule>
    findByRoute_DepartureLocationAndRoute_DestinationLocation(
            String departureLocation,
            String destinationLocation
    );
}
