package com.example.movia_backend.service;

import com.example.movia_backend.models.Driver;
import com.example.movia_backend.models.Schedule;
import com.example.movia_backend.repository.DriverRepository;
import com.example.movia_backend.repository.ScheduleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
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
            return getSchedulesByDriverId(driver.get().getId());
        }
        return getSchedulesByDriverId(userId);
    }

    public List<Schedule> getSchedulesByDriverId(Long driverId) {
        Map<Long, Schedule> unique = new LinkedHashMap<>();

        for (Schedule schedule : scheduleRepository.findByDriver_Id(driverId)) {
            unique.put(schedule.getId(), schedule);
        }
        for (Schedule schedule : scheduleRepository.findByBus_Driver_Id(driverId)) {
            unique.put(schedule.getId(), schedule);
        }

        return new ArrayList<>(unique.values());
    }
}
