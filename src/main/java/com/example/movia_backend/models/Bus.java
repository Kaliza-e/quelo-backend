package com.example.movia_backend.models;

import jakarta.persistence.*;

@Entity
@Table(name = "buses")
public class Bus {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    private String plateNumber;

    private Integer capacity;

    private String status;

    @ManyToOne
    @JoinColumn(name = "driver_id")
    private Driver driver;

    public Bus() {
    }

    public Bus(Long id,
               String plateNumber,
               Integer capacity,
               String status,
               Driver driver) {

        this.id = id;
        this.plateNumber = plateNumber;
        this.capacity = capacity;
        this.status = status;
        this.driver = driver;
    }

    public Long getId() {
        return id;
    }

    public String getPlateNumber() {
        return plateNumber;
    }

    public void setPlateNumber(String plateNumber) {
        this.plateNumber = plateNumber;
    }

    public Integer getCapacity() {
        return capacity;
    }

    public void setCapacity(Integer capacity) {
        this.capacity = capacity;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Driver getDriver() {
        return driver;
    }

    public void setDriver(Driver driver) {
        this.driver = driver;
    }

    public void setId(long id) {
        this.id=id;
    }
}

