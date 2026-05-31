package com.example.movia_backend.controllers;

import com.example.movia_backend.models.BusLocation;
import com.example.movia_backend.models.Tracking;
import com.example.movia_backend.repository.TrackingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

@RestController
@RequestMapping("/api/tracking")
public class TrackingController {

    @Autowired
    private TrackingRepository trackingRepository;

    @PostMapping("/update")
    @PreAuthorize("hasRole('DRIVER')")
    public Tracking updateLocation(@RequestBody Tracking tracking) {
        tracking.setTimestamp(LocalDateTime.now());
        return trackingRepository.save(tracking);
    }
    @GetMapping("/bus/{busId}")
    public Tracking getBusLocation(@PathVariable Long busId) {
        return trackingRepository.findTopByBusIdOrderByTimestampDesc(busId);
    }

    @MessageMapping("/bus-location")
    @SendTo("/topic/live-bus")
    public BusLocation sendLocation(BusLocation location) {

        location.setTimestamp(LocalDateTime.now().toString());

        return location;
    }
}
