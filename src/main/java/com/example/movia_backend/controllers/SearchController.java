package com.example.movia_backend.controllers;

import com.example.movia_backend.dto.RouteSearchResponse;
import com.example.movia_backend.service.SearchService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/search")
public class SearchController {

    @Autowired
    private SearchService searchService;

    @GetMapping
    public List<RouteSearchResponse> searchRoutes(

            @RequestParam String from,
            @RequestParam String to

    ) {

        return searchService.searchRoutes(
                from,
                to
        );
    }
}