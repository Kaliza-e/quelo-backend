package com.example.movia_backend.dto;

import java.util.List;

public class RouteBusGroupResponse {
    private Long routeId;
    private String departureLocation;
    private String destinationLocation;
    private List<BusCompanyInfo> busCompanies;

    public RouteBusGroupResponse(Long routeId, String departureLocation, String destinationLocation, List<BusCompanyInfo> busCompanies) {
        this.routeId = routeId;
        this.departureLocation = departureLocation;
        this.destinationLocation = destinationLocation;
        this.busCompanies = busCompanies;
    }

    public Long getRouteId() {
        return routeId;
    }

    public void setRouteId(Long routeId) {
        this.routeId = routeId;
    }

    public String getDepartureLocation() {
        return departureLocation;
    }

    public void setDepartureLocation(String departureLocation) {
        this.departureLocation = departureLocation;
    }

    public String getDestinationLocation() {
        return destinationLocation;
    }

    public void setDestinationLocation(String destinationLocation) {
        this.destinationLocation = destinationLocation;
    }

    public List<BusCompanyInfo> getBusCompanies() {
        return busCompanies;
    }

    public void setBusCompanies(List<BusCompanyInfo> busCompanies) {
        this.busCompanies = busCompanies;
    }

    public static class BusCompanyInfo {
        private Long companyId;
        private String companyName;
        private String logoUrl;
        private List<BusTypeInfo> busTypes;

        public BusCompanyInfo(Long companyId, String companyName, String logoUrl, List<BusTypeInfo> busTypes) {
            this.companyId = companyId;
            this.companyName = companyName;
            this.logoUrl = logoUrl;
            this.busTypes = busTypes;
        }

        public Long getCompanyId() {
            return companyId;
        }

        public void setCompanyId(Long companyId) {
            this.companyId = companyId;
        }

        public String getCompanyName() {
            return companyName;
        }

        public void setCompanyName(String companyName) {
            this.companyName = companyName;
        }

        public String getLogoUrl() {
            return logoUrl;
        }

        public void setLogoUrl(String logoUrl) {
            this.logoUrl = logoUrl;
        }

        public List<BusTypeInfo> getBusTypes() {
            return busTypes;
        }

        public void setBusTypes(List<BusTypeInfo> busTypes) {
            this.busTypes = busTypes;
        }
    }

    public static class BusTypeInfo {
        private String busType;
        private Integer capacity;
        private Double price;
        private Integer availableSchedules;

        public BusTypeInfo(String busType, Integer capacity, Double price, Integer availableSchedules) {
            this.busType = busType;
            this.capacity = capacity;
            this.price = price;
            this.availableSchedules = availableSchedules;
        }

        public String getBusType() {
            return busType;
        }

        public void setBusType(String busType) {
            this.busType = busType;
        }

        public Integer getCapacity() {
            return capacity;
        }

        public void setCapacity(Integer capacity) {
            this.capacity = capacity;
        }

        public Double getPrice() {
            return price;
        }

        public void setPrice(Double price) {
            this.price = price;
        }

        public Integer getAvailableSchedules() {
            return availableSchedules;
        }

        public void setAvailableSchedules(Integer availableSchedules) {
            this.availableSchedules = availableSchedules;
        }
    }
}
