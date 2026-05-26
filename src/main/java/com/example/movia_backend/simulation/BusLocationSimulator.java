package com.example.movia_backend.simulation;

import com.example.movia_backend.models.BusLocation;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.util.Random;

@Service
public class BusLocationSimulator {

    private final SimpMessagingTemplate template;

    public BusLocationSimulator(SimpMessagingTemplate template) {
        this.template = template;
    }

    @Scheduled(fixedRate = 3000)
    public void simulate() {

        BusLocation location = new BusLocation();

        location.setBusId(1L);
        location.setLatitude(-1.95 + new Random().nextDouble() * 0.01);
        location.setLongitude(30.06 + new Random().nextDouble() * 0.01);

        template.convertAndSend("/topic/live-bus", location);
    }
}