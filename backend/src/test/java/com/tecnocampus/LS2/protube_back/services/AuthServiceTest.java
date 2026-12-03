package com.tecnocampus.LS2.protube_back.services;

import com.tecnocampus.LS2.protube_back.users.AppUser;
import com.tecnocampus.LS2.protube_back.users.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class AuthServiceTest {
    private UserRepository users;
    private PasswordEncoder encoder;
    private AuthService auth;

    @BeforeEach
    void init() {
        users = mock(UserRepository.class);
        encoder = mock(PasswordEncoder.class);
        auth = new AuthService(users, encoder);
    }

    @Test
    void registersNormalizedEmailWithEncodedPassword() {
        when(encoder.encode("secret123")).thenReturn("bcrypt-hash");
        assertEquals("creator@example.com",
                auth.register(" Creator@Example.COM ", "secret123", " Creator_123 ").orElseThrow());
        verify(users).existsByEmailIgnoreCase("creator@example.com");
        verify(users).saveAndFlush(argThat(user ->
                user.getEmail().equals("creator@example.com")
                        && user.getPasswordHash().equals("bcrypt-hash")
                        && user.getUsername().equals("creator_123")));
    }

    @Test
    void rejectsDuplicateAccountBeforeWriting() {
        when(users.existsByEmailIgnoreCase("duplicate@example.com")).thenReturn(true);
        assertTrue(auth.register("duplicate@example.com", "secret123", "duplicate_user").isEmpty());
        verify(users, never()).saveAndFlush(any(AppUser.class));
    }

    @Test
    void handlesDatabaseUniquenessRace() {
        when(encoder.encode("secret123")).thenReturn("bcrypt-hash");
        when(users.saveAndFlush(any(AppUser.class)))
                .thenThrow(new DataIntegrityViolationException("duplicate"));
        assertTrue(auth.register("race@example.com", "secret123", "race_user").isEmpty());
    }
}
