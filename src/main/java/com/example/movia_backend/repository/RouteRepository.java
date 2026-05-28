package com.example.movia_backend.repository;

import com.example.movia_backend.models.Route;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface RouteRepository extends JpaRepository<Route,Long> {

    List<Route> findByDepartureLocation(String departure);
    @Query("""
        SELECT r FROM Route r
        WHERE r.departureLocation = :from
        AND r.destinationLocation = :to
    """)
    List<Route> searchRoute(
            String from,
            String to
    );

    // NATIVE SQL
    @Query(
            value = """
          SELECT * FROM routes
          WHERE departure_location = :from
      """,
            nativeQuery = true
    )
    List<Route> nativeSearch(String from);
}
