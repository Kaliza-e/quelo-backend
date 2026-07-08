package com.example.movia_backend.models;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Entity
@Table(name = "ussd_sessions")
public class UssdSession {

    @Id
    private String sessionId;

    private String phoneNumber;

    @Enumerated(EnumType.STRING)
    private UssdStep currentStep;

    @ElementCollection
    @CollectionTable(name = "ussd_session_temp_data", joinColumns = @JoinColumn(name = "session_id"))
    @MapKeyColumn(name = "data_key")
    @Column(name = "data_value")
    private Map<String, String> tempData = new HashMap<>();

    private LocalDateTime lastUpdated;

    public UssdSession() {
        this.lastUpdated = LocalDateTime.now();
    }

    public UssdSession(String sessionId, String phoneNumber, UssdStep currentStep) {
        this.sessionId = sessionId;
        this.phoneNumber = phoneNumber;
        this.currentStep = currentStep;
        this.lastUpdated = LocalDateTime.now();
    }

    public String getSessionId() {
        return sessionId;
    }

    public void setSessionId(String sessionId) {
        this.sessionId = sessionId;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }

    public UssdStep getCurrentStep() {
        return currentStep;
    }

    public void setCurrentStep(UssdStep currentStep) {
        this.currentStep = currentStep;
    }

    public Map<String, String> getTempData() {
        return tempData;
    }

    public void setTempData(Map<String, String> tempData) {
        this.tempData = tempData;
    }

    public LocalDateTime getLastUpdated() {
        return lastUpdated;
    }

    public void setLastUpdated(LocalDateTime lastUpdated) {
        this.lastUpdated = lastUpdated;
    }
}
