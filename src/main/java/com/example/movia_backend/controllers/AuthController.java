package com.example.movia_backend.controllers;

import com.example.movia_backend.dto.LoginRequest;
import com.example.movia_backend.dto.LoginResponse;
import com.example.movia_backend.dto.RegisterRequest;
import com.example.movia_backend.dto.RegisterResponse;
import com.example.movia_backend.models.Driver;
import com.example.movia_backend.models.User;
import com.example.movia_backend.repository.DriverRepository;
import com.example.movia_backend.repository.UserRepository;
import com.example.movia_backend.service.AuthService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    @Autowired
    private AuthService authService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DriverRepository driverRepository;

    @PostMapping("/register")
    public RegisterResponse register(@RequestBody RegisterRequest request) {
        return authService.register(request);
    }

    @PostMapping("/login")
    public LoginResponse login(@RequestBody LoginRequest request) {
        // Perform normal login
        LoginResponse response = authService.login(request);

        // After successful login, auto-link admin-created driver records
        // that share the same phone number but have no userId yet
        try {
            User user = userRepository.findByEmail(request.getEmail())
                    .orElse(null);

            if (user != null) {
                Optional<Driver> unlinkedDriver = driverRepository
                        .findByPhoneNumberAndUserIdIsNull(user.getPhoneNumber());

                if (unlinkedDriver.isPresent()) {
                    Driver driver = unlinkedDriver.get();
                    driver.setUserId(user.getId());
                    driverRepository.save(driver);
                }
            }
        } catch (Exception e) {
            // Don't fail login if linking fails
            System.err.println("Driver auto-link failed: " + e.getMessage());
        }

        return response;
    }
    
    @PostMapping("/google-login")
    public LoginResponse googleLogin(@RequestBody com.example.movia_backend.dto.GoogleLoginRequest request) {
        return authService.googleLogin(request.getIdToken());
    }

    @GetMapping("/me")
    public User me(Authentication authentication) {
        String email = authentication.getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
}