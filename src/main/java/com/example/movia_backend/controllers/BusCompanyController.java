package com.example.movia_backend.controllers;

import com.example.movia_backend.models.BusCompany;
import com.example.movia_backend.repository.BusCompanyRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bus-companies")
public class BusCompanyController {

    @Autowired
    private BusCompanyRepository busCompanyRepository;

    @PostMapping
    public BusCompany createBusCompany(@RequestBody BusCompany busCompany) {
        return busCompanyRepository.save(busCompany);
    }

    @GetMapping
    public List<BusCompany> getAllBusCompanies() {
        return busCompanyRepository.findByIsActiveTrue();
    }

    @GetMapping("/{id}")
    public BusCompany getBusCompanyById(@PathVariable Long id) {
        return busCompanyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("BusCompany not found with id: " + id));
    }

    @PutMapping("/{id}")
    public BusCompany updateBusCompany(@PathVariable Long id, @RequestBody BusCompany busCompanyDetails) {
        BusCompany busCompany = busCompanyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("BusCompany not found with id: " + id));

        busCompany.setName(busCompanyDetails.getName());
        busCompany.setDescription(busCompanyDetails.getDescription());
        busCompany.setLogoUrl(busCompanyDetails.getLogoUrl());
        busCompany.setContactEmail(busCompanyDetails.getContactEmail());
        busCompany.setContactPhone(busCompanyDetails.getContactPhone());
        busCompany.setAddress(busCompanyDetails.getAddress());
        busCompany.setIsActive(busCompanyDetails.getIsActive());

        return busCompanyRepository.save(busCompany);
    }

    @DeleteMapping("/{id}")
    public void deleteBusCompany(@PathVariable Long id) {
        BusCompany busCompany = busCompanyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("BusCompany not found with id: " + id));
        busCompany.setIsActive(false);
        busCompanyRepository.save(busCompany);
    }
}
