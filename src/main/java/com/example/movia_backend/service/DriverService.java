package com.example.movia_backend.service;

import com.example.movia_backend.models.Driver;
import com.example.movia_backend.models.Schedule;
import com.example.movia_backend.repository.DriverRepository;
import com.example.movia_backend.repository.ScheduleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class DriverService {

    @Autowired
    private DriverRepository driverRepository;

    @Autowired
    private ScheduleRepository scheduleRepository;

    public Driver saveDriver(Driver driver) {
        return driverRepository.save(driver);
    }

    public List<Driver> getAllDrivers() {
        return driverRepository.findAll();
    }

    public Optional<Driver> getDriverById(Long id) {
        return driverRepository.findById(id);
    }

    public void deleteDriver(Long id) {
        driverRepository.deleteById(id);
    }

    public List<Schedule> getSchedulesByUserId(Long userId) {
        Optional<Driver> driver = driverRepository.findByUserId(userId);
        if (driver.isPresent()) {
            // Self-registered driver: userId links to Driver record
            return scheduleRepository.findByDriver_Id(driver.get().getId());
        }
        // Admin-created driver has no userId — return empty,
        // they must be linked first via auth flow
        return List.of();
    }

    public List<Schedule> getSchedulesByDriverId(Long driverId) {
        return scheduleRepository.findByDriver_Id(driverId);
    }
}