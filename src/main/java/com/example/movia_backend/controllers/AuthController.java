package com.example.movia_backend.controllers;

import com.example.movia_backend.dto.LoginRequest;
import com.example.movia_backend.dto.LoginResponse;
import com.example.movia_backend.dto.RegisterRequest;
import com.example.movia_backend.dto.RegisterResponse;
import com.example.movia_backend.models.User;
import com.example.movia_backend.repository.UserRepository;
import com.example.movia_backend.service.AuthService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    @Autowired
    private AuthService authService;
    @Autowired
    private UserRepository userRepository;

    @PostMapping("/register")
    public RegisterResponse register(@RequestBody RegisterRequest request) {
        return authService.register(request);
    }

    @PostMapping("/login")
    public LoginResponse login(@RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @GetMapping("/me")
    public User me(Authentication authentication) {
        String email = authentication.getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
}