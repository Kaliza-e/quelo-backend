package com.example.movia_backend.repository;

import com.example.movia_backend.models.Bus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BusRepository
        extends JpaRepository<Bus, Long> {

    List<Bus> findByCapacityGreaterThan(
            Integer capacity
    );
    
    boolean existsByDriverId(Long driverId);
    
    List<Bus> findByBusCompanyId(Long busCompanyId);
}