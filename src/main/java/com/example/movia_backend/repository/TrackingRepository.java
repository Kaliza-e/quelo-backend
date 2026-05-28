package com.example.movia_backend.repository;

import com.example.movia_backend.models.Tracking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface TrackingRepository extends JpaRepository<Tracking, Long> {
    Tracking findTopByBusIdOrderByTimestampDesc(Long busId);
    @Query("""
        SELECT t FROM Tracking t
        WHERE t.bus.id = :busId
        ORDER BY t.timestamp DESC
    """)
    Tracking getLatestTracking(Long busId);
}
