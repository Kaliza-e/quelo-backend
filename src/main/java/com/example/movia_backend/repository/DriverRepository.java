package com.example.movia_backend.repository;

import com.example.movia_backend.models.Driver;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DriverRepository extends JpaRepository<Driver, Long> {
    Optional<Driver> findByUserId(Long userId);
    // Used to auto-link admin-created drivers at login
    Optional<Driver> findByPhoneNumberAndUserIdIsNull(String phoneNumber);
    List<Driver> findByBusCompanyId(Long busCompanyId);
}