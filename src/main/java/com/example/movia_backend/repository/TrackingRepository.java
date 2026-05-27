package com.example.movia_backend.repository;

import com.example.movia_backend.models.Tracking;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TrackingRepository extends JpaRepository<Tracking, Long> {
    Tracking findTopByBusIdOrderByTimestampDesc(Long busId);
}
