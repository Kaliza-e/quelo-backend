package com.example.movia_backend.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;

import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http
    ) throws Exception {

        http
                .cors(cors -> {})
                .csrf(csrf -> csrf.disable())

                .authorizeHttpRequests(auth -> auth

                        // PUBLIC ENDPOINTS
                        .requestMatchers(
                                "/api/auth/**",
                                "/api/users/register",

                                // SWAGGER
                                "/swagger-ui/**",
                                "/v3/api-docs/**"
                        ).permitAll()

                        // PROTECTED ENDPOINTS
                        .anyRequest().authenticated()
                )

                // Disable Spring default login page
                .formLogin(form -> form.disable());

        return http.build();
    }
}