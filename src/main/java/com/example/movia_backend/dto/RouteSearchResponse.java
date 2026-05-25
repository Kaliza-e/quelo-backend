package com.example.movia_backend.dto;

import java.time.LocalDateTime;

public class RouteSearchResponse {

    private Long scheduleId;

    private String departureLocation;

    private String destinationLocation;

    private Double price;

    private String busPlateNumber;

    private String driverName;

    private Integer availableSeats;

    private LocalDateTime departureTime;

    private LocalDateTime arrivalTime;

    public RouteSearchResponse(
            Long scheduleId,
            String departureLocation,
            String destinationLocation,
            Double price,
            String busPlateNumber,
            String driverName,
            Integer availableSeats,
            LocalDateTime departureTime,
            LocalDateTime arrivalTime
    ) {

        this.scheduleId = scheduleId;
        this.departureLocation = departureLocation;
        this.destinationLocation = destinationLocation;
        this.price = price;
        this.busPlateNumber = busPlateNumber;
        this.driverName = driverName;
        this.availableSeats = availableSeats;
        this.departureTime = departureTime;
        this.arrivalTime = arrivalTime;
    }

    public Long getScheduleId() {
        return scheduleId;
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
}