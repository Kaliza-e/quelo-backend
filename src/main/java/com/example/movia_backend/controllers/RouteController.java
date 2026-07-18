package com.example.movia_backend.controllers;

import com.example.movia_backend.dto.RouteSearchResponse;
import com.example.movia_backend.models.Route;
import com.example.movia_backend.service.RouteService;
import com.example.movia_backend.service.SearchService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@RestController
@RequestMapping("/api/routes")
public class RouteController {

    @Autowired
    private RouteService routeService;

    @Autowired
    private SearchService searchService;

    @GetMapping("/search")
    public List<RouteSearchResponse> searchRoutes(
            @RequestParam(required = false) String origin,
            @RequestParam(required = false) String destination,
            @RequestParam(required = false) String from,
            @RequestParam(required = false) String to,
            @RequestParam(required = false) LocalDate date,
            @RequestParam(required = false) LocalTime time
    ) {
        String departure = origin != null ? origin : from;
        String arrival = destination != null ? destination : to;
        return searchService.searchRoutes(departure, arrival, date, time);
    }

    @GetMapping("/grouped")
    public List<com.example.movia_backend.dto.RouteBusGroupResponse> getGroupedRoutes(
            @RequestParam(required = false) String origin,
            @RequestParam(required = false) String destination,
            @RequestParam(required = false) String from,
            @RequestParam(required = false) String to
    ) {
        String departure = origin != null ? origin : from;
        String arrival = destination != null ? destination : to;
        return searchService.getRoutesGroupedByBusCompanies(departure, arrival);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public Route createRoute(@RequestBody Route route) {
        return routeService.saveRoute(route);
    }

    @GetMapping
    public List<Route> getAllRoutes() {
        return routeService.getAllRoutes();
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Route updateRoute(@PathVariable Long id, @RequestBody Route route) {
        Route existing = routeService.getRouteById(id)
                .orElseThrow(() -> new RuntimeException("Route not found"));

        existing.setDepartureLocation(route.getDepartureLocation());
        existing.setDestinationLocation(route.getDestinationLocation());
        existing.setDistanceKm(route.getDistanceKm());
        existing.setPrice(route.getPrice());
        existing.setEstimatedDurationMinutes(route.getEstimatedDurationMinutes());

        return routeService.saveRoute(existing);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void deleteRoute(@PathVariable Long id) {
        routeService.deleteRoute(id);
    }
}
