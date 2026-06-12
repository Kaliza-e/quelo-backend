package com.example.movia_backend.repository;

import com.example.movia_backend.models.Booking;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookingRepository
        extends JpaRepository<Booking, Long> {
}