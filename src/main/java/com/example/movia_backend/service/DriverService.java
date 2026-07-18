package com.example.movia_backend.service;

import com.example.movia_backend.models.BusCompany;
import com.example.movia_backend.models.Driver;
import com.example.movia_backend.models.Schedule;
import com.example.movia_backend.models.User;
import com.example.movia_backend.repository.BusCompanyRepository;
import com.example.movia_backend.repository.DriverRepository;
import com.example.movia_backend.repository.ScheduleRepository;
import com.example.movia_backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class DriverService {

    @Autowired
    private DriverRepository driverRepository;

    @Autowired
    private ScheduleRepository scheduleRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BusCompanyRepository busCompanyRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private EmailService emailService;

    public Driver saveDriver(Driver driver) {
        return driverRepository.save(driver);
    }

    public Driver registerDriverWithCredentials(Driver driver, Long busCompanyId) {
        // Generate random password
        String generatedPassword = UUID.randomUUID().toString().substring(0, 8);
        
        // Create user account for driver
        User user = new User();
        user.setFirstName(driver.getFirstName());
        user.setLastName(driver.getLastName());
        user.setEmail(driver.getFirstName().toLowerCase() + "." + driver.getLastName().toLowerCase() + "@driver.com");
        user.setPassword(passwordEncoder.encode(generatedPassword));
        user.setPhoneNumber(driver.getPhoneNumber());
        user.setRole(com.example.movia_backend.models.Role.DRIVER);
        
        User savedUser = userRepository.save(user);
        
        // Link user to driver
        driver.setUserId(savedUser.getId());
        
        // Link to bus company if provided
        if (busCompanyId != null) {
            BusCompany busCompany = busCompanyRepository.findById(busCompanyId)
                    .orElseThrow(() -> new RuntimeException("Bus company not found"));
            driver.setBusCompany(busCompany);
        }
        
        Driver savedDriver = driverRepository.save(driver);
        
        // Send email with credentials
        sendDriverCredentialsEmail(savedDriver, savedUser.getEmail(), generatedPassword);
        
        return savedDriver;
    }

    private void sendDriverCredentialsEmail(Driver driver, String email, String password) {
        String subject = "Your Movia Driver Account Credentials";
        String body = String.format(
            "Dear %s %s,\n\n" +
            "Your driver account has been created successfully.\n\n" +
            "Login Email: %s\n" +
            "Temporary Password: %s\n\n" +
            "Please log in and change your password immediately.\n\n" +
            "Best regards,\nMovia Team",
            driver.getFirstName(),
            driver.getLastName(),
            email,
            password
        );
        
        emailService.sendEmail(email, subject, body);
    }

    public List<Driver> getAllDrivers() {
        return driverRepository.findAll();
    }

    public Optional<Driver> getDriverById(Long id) {
        return driverRepository.findById(id);
    }

    public void deleteDriver(Long id) {
        driverRepository.deleteById(id);
    }

    public List<Schedule> getSchedulesByUserId(Long userId) {
        Optional<Driver> driver = driverRepository.findByUserId(userId);
        if (driver.isPresent()) {
            // Self-registered driver: userId links to Driver record
            return scheduleRepository.findByDriver_Id(driver.get().getId());
        }
        // Admin-created driver has no userId — return empty,
        // they must be linked first via auth flow
        return List.of();
    }

    public List<Schedule> getSchedulesByDriverId(Long driverId) {
        return scheduleRepository.findByDriver_Id(driverId);
    }

    public List<Driver> getDriversByBusCompany(Long busCompanyId) {
        return driverRepository.findByBusCompanyId(busCompanyId);
    }
}