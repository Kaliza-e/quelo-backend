package com.example.movia_backend.controllers;

import com.example.movia_backend.models.Driver;
import com.example.movia_backend.models.Schedule;
import com.example.movia_backend.service.DriverService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/drivers")
public class DriverController {

    @Autowired
    private DriverService driverService;

    @GetMapping
    public List<Driver> getAllDrivers() {
        return driverService.getAllDrivers();
    }

    @GetMapping("/user/{userId}/schedules")
    public List<Schedule> getSchedulesByUserId(@PathVariable Long userId) {
        return driverService.getSchedulesByUserId(userId);
    }

    @GetMapping("/{id}/schedules")
    public List<Schedule> getSchedulesByDriverId(@PathVariable Long id) {
        return driverService.getSchedulesByDriverId(id);
    }

    @GetMapping("/{id}")
    public Driver getDriverById(@PathVariable Long id) {
        return driverService.getDriverById(id)
                .orElseThrow(() -> new RuntimeException("Driver not found"));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public Driver createDriver(@RequestBody Driver driver) {
        return driverService.saveDriver(driver);
    }

    @PostMapping("/register-with-credentials")
    @PreAuthorize("hasRole('ADMIN')")
    public Driver registerDriverWithCredentials(@RequestBody Driver driver, @RequestParam Long busCompanyId) {
        return driverService.registerDriverWithCredentials(driver, busCompanyId);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Driver updateDriver(@PathVariable Long id, @RequestBody Driver driver) {
        Driver existing = driverService.getDriverById(id)
                .orElseThrow(() -> new RuntimeException("Driver not found"));

        existing.setFirstName(driver.getFirstName());
        existing.setLastName(driver.getLastName());
        existing.setPhoneNumber(driver.getPhoneNumber());
        existing.setLicenseNumber(driver.getLicenseNumber());
        existing.setNationalId(driver.getNationalId());

        return driverService.saveDriver(existing);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void deleteDriver(@PathVariable Long id) {
        driverService.deleteDriver(id);
    }
}
