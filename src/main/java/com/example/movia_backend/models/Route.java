package com.example.movia_backend.models;

import jakarta.persistence.*;

@Entity
@Table(name = "routes")
public class Route {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String departureLocation;

    private String destinationLocation;

    private Double distanceKm;

    private Double price;

    private Integer estimatedDurationMinutes;

    @ManyToOne
    @JoinColumn(name = "bus_company_id")
    private BusCompany busCompany;

    public Route() {
    }

    public Route(Long id,
                 String departureLocation,
                 String destinationLocation,
                 Double distanceKm,
                 Double price,
                 Integer estimatedDurationMinutes) {

        this.id = id;
        this.departureLocation = departureLocation;
        this.destinationLocation = destinationLocation;
        this.distanceKm = distanceKm;
        this.price = price;
        this.estimatedDurationMinutes =
                estimatedDurationMinutes;
    }

    public Long getId() {
        return id;
    }

    public String getDepartureLocation() {
        return departureLocation;
    }

    public void setDepartureLocation(
            String departureLocation) {

        this.departureLocation = departureLocation;
    }

    public String getDestinationLocation() {
        return destinationLocation;
    }

    public void setDestinationLocation(
            String destinationLocation) {

        this.destinationLocation =
                destinationLocation;
    }

    public Double getDistanceKm() {
        return distanceKm;
    }

    public void setDistanceKm(Double distanceKm) {
        this.distanceKm = distanceKm;
    }

    public Double getPrice() {
        return price;
    }

    public void setPrice(Double price) {
        this.price = price;
    }

    public Integer getEstimatedDurationMinutes() {
        return estimatedDurationMinutes;
    }

    public void setEstimatedDurationMinutes(Integer estimatedDurationMinutes) {
        this.estimatedDurationMinutes = estimatedDurationMinutes;
    }

    public void setId(long l) {
    }

    public BusCompany getBusCompany() {
        return busCompany;
    }

    public void setBusCompany(BusCompany busCompany) {
        this.busCompany = busCompany;
    }
}
