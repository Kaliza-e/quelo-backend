package com.example.movia_backend.security;

import com.example.movia_backend.models.User;
import com.example.movia_backend.repository.UserRepository;

import org.springframework.security.core.userdetails.*;
import org.springframework.stereotype.Service;
import org.springframework.security.core.userdetails.UserDetailsService;

import java.util.Collections;

@Service
public class CustomUserDetailsService
                implements UserDetailsService {

        private final UserRepository userRepository;

        public CustomUserDetailsService(
                        UserRepository userRepository) {
                this.userRepository = userRepository;
        }

        @Override
        public UserDetails loadUserByUsername(
                        String email) throws UsernameNotFoundException {

                User user = userRepository.findByEmail(email)
           .orElseGet(() -> userRepository.findByUsername(email)
           .orElseThrow(() -> new UsernameNotFoundException(
                                                                "User not found")));

                return new org.springframework.security.core.userdetails.User(
                                user.getEmail(),
                                user.getPassword(),
                                Collections.singleton(
                                                () -> "ROLE_" + user.getRole()));
        }
}