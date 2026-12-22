package com.pawsandwhiskers.petcare.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
public class RootController {

    @GetMapping("/")
    public Map<String, String> info() {
        return Map.of(
                "service", "Paws & Whiskers PetCare Scheduler API",
                "status", "running",
                "webApp", "http://localhost:5173",
                "swaggerUi", "http://localhost:8080/swagger-ui.html"
        );
    }
}
