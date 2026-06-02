package com.example.movia_backend.dto;

public class LoginRequest {
    private String email;
    private String username;
    private String password;

    public LoginRequest() {
    }

    public String getEmail() {
        return email;
    }

    public String getUsername() {
        return username;
    }

    public String getPassword() {
        return password;
    }
}
