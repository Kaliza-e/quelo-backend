package com.example.movia_backend.dto;

import java.time.LocalDateTime;

public class RouteSearchResponse {

    private Long scheduleId;
    private Long routeId;
    private String departureLocation;
    private String destinationLocation;
    private Double price;
    private String busPlateNumber;
    private String driverName;
    private Integer availableSeats;
    private LocalDateTime departureTime;
    private LocalDateTime arrivalTime;
    private Integer busCapacity;

    public RouteSearchResponse(
            Long scheduleId,
            Long routeId,
            String departureLocation,
            String destinationLocation,
            Double price,
            String busPlateNumber,
            String driverName,
            Integer availableSeats,
            LocalDateTime departureTime,
            LocalDateTime arrivalTime,
            Integer busCapacity
    ) {
        this.scheduleId = scheduleId;
        this.routeId = routeId;
        this.departureLocation = departureLocation;
        this.destinationLocation = destinationLocation;
        this.price = price;
        this.busPlateNumber = busPlateNumber;
        this.driverName = driverName;
        this.availableSeats = availableSeats;
        this.departureTime = departureTime;
        this.arrivalTime = arrivalTime;
        this.busCapacity = busCapacity;
    }

    public Long getScheduleId() {
        return scheduleId;
    }

    public Long getRouteId() {
        return routeId;
    }

    public String getDepartureLocation() {
        return departureLocation;
    }

    public String getDestinationLocation() {
        return destinationLocation;
    }

    public Double getPrice() {
        return price;
    }

    public String getBusPlateNumber() {
        return busPlateNumber;
    }

    public String getDriverName() {
        return driverName;
    }

    public Integer getAvailableSeats() {
        return availableSeats;
    }

    public LocalDateTime getDepartureTime() {
        return departureTime;
    }

    public LocalDateTime getArrivalTime() {
        return arrivalTime;
    }

    public Integer getBusCapacity() {
        return busCapacity;
    }
}
