package com.example.movia_backend.dto;

import com.example.movia_backend.models.User;

public class LoginResponse {

    private String token;
    private String role;
    private User user;

    public LoginResponse(String token, String role, User user) {
        this.token = token;
        this.role = role;
        this.user = user;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }
}