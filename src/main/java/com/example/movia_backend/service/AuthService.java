package com.example.movia_backend.service;

import com.example.movia_backend.dto.LoginRequest;
import com.example.movia_backend.dto.LoginResponse;
import com.example.movia_backend.dto.RegisterRequest;
import com.example.movia_backend.dto.RegisterResponse;
import com.example.movia_backend.models.User;
import com.example.movia_backend.repository.UserRepository;
import com.example.movia_backend.security.JwtUtil;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

        @Autowired
        private UserRepository userRepository;

        @Autowired
        private PasswordEncoder passwordEncoder;

        @Autowired
        private JwtUtil jwtUtil;

        public LoginResponse login(LoginRequest loginRequest) {

                User user = null;
                if (loginRequest.getUsername() != null && !loginRequest.getUsername().isBlank()) {
                        user = userRepository.findByUsername(loginRequest.getUsername()).orElse(null);
                }
                if (user == null && loginRequest.getEmail() != null && !loginRequest.getEmail().isBlank()) {
                        user = userRepository.findByEmail(loginRequest.getEmail()).orElse(null);
                }
                if (user == null) {
                        throw new RuntimeException("User not found");
                }

                boolean matches = passwordEncoder.matches(
                                loginRequest.getPassword(),
                                user.getPassword());

                if (!matches) {
                        throw new RuntimeException("Wrong password");
                }

                String token = jwtUtil.generateToken(
                                user.getEmail(),
                                user.getRole().name());

                return new LoginResponse(
                                token,
                                user.getRole().name(),
                                user);
        }

        public RegisterResponse register(RegisterRequest request) {

                User user = new User();

                user.setFirstName(request.getFirstName());
                user.setLastName(request.getLastName());
                user.setUsername(request.getUsername());
                user.setEmail(request.getEmail());
                user.setPhoneNumber(request.getPhoneNumber());

                user.setPassword(
                                passwordEncoder.encode(
                                                request.getPassword()));

                user.setRole(request.getRole());

                User savedUser = userRepository.save(user);

                return new RegisterResponse(
                                "User registered successfully",
                                savedUser.getEmail(),
                                savedUser.getRole().name());
        }

        public LoginResponse googleLogin(String idTokenString) {
                try {
                        com.google.api.client.http.HttpTransport transport = new com.google.api.client.http.javanet.NetHttpTransport();
                        com.google.api.client.json.JsonFactory jsonFactory = new com.google.api.client.json.gson.GsonFactory();
                        
                        // Replace with actual Client ID or inject from properties
                        String clientId = "YOUR_CLIENT_ID.apps.googleusercontent.com"; 
                        
                        com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier verifier = 
                                new com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier.Builder(transport, jsonFactory)
                                .setAudience(java.util.Collections.singletonList(clientId))
                                .build();

                        com.google.api.client.googleapis.auth.oauth2.GoogleIdToken idToken = verifier.verify(idTokenString);
                        
                        if (idToken != null) {
                                com.google.api.client.googleapis.auth.oauth2.GoogleIdToken.Payload payload = idToken.getPayload();
                                String email = payload.getEmail();
                                
                                User user = userRepository.findByEmail(email).orElse(null);
                                if (user == null) {
                                        // Auto-register
                                        user = new User();
                                        user.setEmail(email);
                                        user.setFirstName((String) payload.get("given_name"));
                                        user.setLastName((String) payload.get("family_name"));
                                        user.setUsername(email);
                                        // Random password for google users
                                        user.setPassword(passwordEncoder.encode(java.util.UUID.randomUUID().toString()));
                                        user.setRole(com.example.movia_backend.models.Role.PASSENGER);
                                        user = userRepository.save(user);
                                }
                                
                                String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());
                                return new LoginResponse(token, user.getRole().name(), user);
                        } else {
                                throw new RuntimeException("Invalid ID token.");
                        }
                } catch (Exception e) {
                        throw new RuntimeException("Failed to verify Google token: " + e.getMessage());
                }
        }
}