package com.example.movia_backend.controllers;

import com.example.movia_backend.models.Driver;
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
    @PostMapping("/register")
    public Driver registerDriver(@RequestBody Driver driver) {
        return driverService.saveDriver(driver);
    }
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void deleteDriver(@PathVariable Long id) {
        driverService.deleteDriver(id);
    }
}
