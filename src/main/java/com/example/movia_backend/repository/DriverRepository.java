package com.example.movia_backend.repository;

import com.example.movia_backend.models.Driver;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface DriverRepository extends JpaRepository<Driver, Long> {

    //Optional<Driver> findByName(String name);

}
