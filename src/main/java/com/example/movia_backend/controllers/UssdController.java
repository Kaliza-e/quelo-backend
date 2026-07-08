package com.example.movia_backend.controllers;

import com.example.movia_backend.dto.UssdRequestDto;
import com.example.movia_backend.dto.UssdResponseDto;
import com.example.movia_backend.service.UssdService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ussd")
public class UssdController {

    @Autowired
    private UssdService ussdService;

    @PostMapping(produces = "text/plain")
    public String handleUssd(
            @RequestParam(required = false) String sessionId,
            @RequestParam(required = false) String phoneNumber,
            @RequestParam(required = false) String text
    ) {
        UssdRequestDto request = new UssdRequestDto(sessionId, phoneNumber, text);
        UssdResponseDto response = ussdService.processRequest(request);
        return response.getResponseMessage();
    }
}