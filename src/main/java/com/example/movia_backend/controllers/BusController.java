package com.example.movia_backend.controllers;
import com.example.movia_backend.models.Bus;
import com.example.movia_backend.service.BusService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/buses")
public class BusController {
    @Autowired
    private BusService busService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public Bus createBus(@RequestBody Bus bus) {
        return busService.saveBus(bus);
    }

    @GetMapping
    public List<Bus> getAllBuses() {
        return busService.getAllBuses();
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Bus updateBus(@PathVariable Long id, @RequestBody Bus bus) {
        Bus existing = busService.getBusById(id)
                .orElseThrow(() -> new RuntimeException("Bus not found"));

        existing.setPlateNumber(bus.getPlateNumber());
        existing.setCapacity(bus.getCapacity());
        existing.setStatus(bus.getStatus());
        existing.setDriver(bus.getDriver());

        return busService.saveBus(existing);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void deleteBus(@PathVariable Long id) {
        busService.deleteBus(id);
    }
}
