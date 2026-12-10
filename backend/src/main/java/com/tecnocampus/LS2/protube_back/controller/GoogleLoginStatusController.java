package com.tecnocampus.LS2.protube_back.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
public class GoogleLoginStatusController {
    private final boolean enabled;

    public GoogleLoginStatusController(@Value("${protube.google.enabled:false}") boolean enabled) {
        this.enabled = enabled;
    }

    @GetMapping("/api/auth/google/status")
    public Map<String, Boolean> status() {
        return Map.of("enabled", enabled);
    }
}
