package com.tecnocampus.LS2.protube_back.controller;

import com.tecnocampus.LS2.protube_back.services.AuthService;
import com.tecnocampus.LS2.protube_back.services.CreatorIdentityService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService authService;
    private final CreatorIdentityService identities;

    public AuthController(AuthService authService, CreatorIdentityService identities) {
        this.authService = authService;
        this.identities = identities;
    }

    public record Registration(@NotBlank @Email String email,
                               @NotBlank @Size(min = 8, max = 72) String password,
                               @NotBlank @Size(min = 3, max = 30) String username) {}

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody Registration input) {
        try {
            return authService.register(input.email(), input.password(), input.username())
                    .<ResponseEntity<?>>map(email ->
                            ResponseEntity.status(HttpStatus.CREATED).body(Map.of("email", email)))
                    .orElseGet(() -> ResponseEntity.status(HttpStatus.CONFLICT)
                                    .body(Map.of("error", "Email or username already registered")));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", ex.getMessage()));
        }

    }
    @GetMapping("/me")
    public Map<String, String> me(Authentication authentication) {
        return Map.of("email", authentication.getName(), "publicName", identities.handleFor(authentication.getName()));
    }
}
