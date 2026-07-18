package com.example.movia_backend.controllers;

import com.example.movia_backend.dto.RouteBusGroupResponse;
import com.example.movia_backend.dto.RouteSearchResponse;
import com.example.movia_backend.service.SearchService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@RestController
@RequestMapping("/api/search")
public class SearchController {

    @Autowired
    private SearchService searchService;

    @GetMapping
    public List<RouteSearchResponse> searchRoutes(
            @RequestParam String from,
            @RequestParam String to,
            @RequestParam(required = false) LocalDate date,
            @RequestParam(required=false) LocalTime time

    ) {

        return searchService.searchRoutes(
                from,
                to,
                date,
                time
        );
    }

    @GetMapping("/grouped")
    public List<RouteBusGroupResponse> getRoutesGroupedByBusCompanies(
            @RequestParam String from,
            @RequestParam String to
    ) {
        return searchService.getRoutesGroupedByBusCompanies(from, to);
    }
}