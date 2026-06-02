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
}