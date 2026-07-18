package com.example.movia_backend.service;

import com.example.movia_backend.models.Bus;
import com.example.movia_backend.repository.BusRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;


@Service
public class BusService {

    @Autowired
    private BusRepository busRepository;

    public Bus saveBus(Bus bus) {
        if (bus.getDriver() != null) {
            boolean driverTaken = busRepository.existsByDriverId(bus.getDriver().getId());
            if (driverTaken) {
                // To avoid runtime issues, we should ideally use a specific exception
                throw new IllegalArgumentException("Driver is already assigned to another bus.");
            }
            
            if (bus.getBusCompany() != null && bus.getDriver().getBusCompany() != null) {
                if (!bus.getBusCompany().getId().equals(bus.getDriver().getBusCompany().getId())) {
                    throw new IllegalArgumentException("Driver and Bus must belong to the same Bus Company.");
                }
            }
        }
        return busRepository.save(bus);
    }

    public List<Bus>getAllBuses() {
        return busRepository.findAll();
    }

    public Optional<Bus> getBusById(Long id) {
        return busRepository.findById(id);
    }

    public void deleteBus(Long id) {
        busRepository.deleteById(id);
    }
}
