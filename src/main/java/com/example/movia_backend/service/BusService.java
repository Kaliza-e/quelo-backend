package com.example.movia_backend.service;

import com.example.movia_backend.models.Bus;
import com.example.movia_backend.repository.BusRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BusService {

    @Autowired
    private BusRepository busRepository;

    public Bus saveBus(Bus bus) {
        return busRepository.save(bus);
    }

    public List<Bus>getAllBuses() {
        return busRepository.findAll();
    }
}
