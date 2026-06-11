package com.example.movia_backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class MoviaBackendApplication {

    public static void main(String[] args) {
        SpringApplication.run(MoviaBackendApplication.class, args);
    }
}

