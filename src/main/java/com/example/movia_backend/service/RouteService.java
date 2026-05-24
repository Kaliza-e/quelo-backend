package com.example.movia_backend.service;

import com.example.movia_backend.models.Route;
import com.example.movia_backend.repository.RouteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RouteService {
    @Autowired
    private RouteRepository routeRepository;

    public Route saveRoute(Route route) {
        return routeRepository.save(route);
    }
    public List<Route> getAllRoutes() {
        return routeRepository.findAll();
    }
}
