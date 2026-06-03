package com.example.movia_backend.controllers;

import com.example.movia_backend.models.Route;
import com.example.movia_backend.service.RouteService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/routes")
public class RouteController {

    @Autowired
    private RouteService routeService;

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
