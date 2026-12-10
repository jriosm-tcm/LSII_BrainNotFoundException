package com.tecnocampus.LS2.protube_back.services;

import com.tecnocampus.LS2.protube_back.users.AppUser;
import com.tecnocampus.LS2.protube_back.users.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.oidc.OidcIdToken;
import org.springframework.security.oauth2.core.oidc.user.DefaultOidcUser;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class GoogleAccountServiceTest {
    UserRepository users;
    GoogleAccountService service;

    @BeforeEach void setup() {
        users = mock(UserRepository.class);
        PasswordEncoder encoder = mock(PasswordEncoder.class);
        when(encoder.encode(anyString())).thenReturn("random-hash");
        service = new GoogleAccountService(users, encoder);
    }

    OidcUser identity(String subject, String email, boolean verified) {
        var token = new OidcIdToken("test-token", Instant.now(), Instant.now().plusSeconds(120),
                Map.of("sub", subject, "email", email, "email_verified", verified));
        return new DefaultOidcUser(List.of(), token, "sub");
    }

    @Test void provisionsNewVerifiedGoogleAccount() {
        when(users.saveAndFlush(any(AppUser.class))).thenAnswer(call -> call.getArgument(0));
        var principal = service.authenticate(identity("google-id", "Example@gmail.com", true));
        assertEquals("example@gmail.com", principal.getName());
        assertTrue(principal.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_USER")));
        verify(users).saveAndFlush(argThat(user -> user.getGoogleSubject().equals("google-id")
                && user.getEmail().equals("example@gmail.com") && user.getUsername().matches("google_[a-f0-9]{20}")));
    }

    @Test void existingSubjectRestoresSameLocalAccount() {
        when(users.findByGoogleSubject("google-id")).thenReturn(Optional.of(
                AppUser.googleAccount("example@gmail.com", "hash", "creator", "google-id")));
        assertEquals("example@gmail.com", service.authenticate(identity("google-id", "example@gmail.com", true)).getName());
        verify(users, never()).saveAndFlush(any());
    }

    @Test void unverifiedEmailRejected() {
        assertThrows(OAuth2AuthenticationException.class, () -> service.authenticate(identity("google-id", "example@gmail.com", false)));
        verifyNoInteractions(users);
    }

    @Test void neverLinksExistingAccountByEmail() {
        when(users.existsByEmailIgnoreCase("example@gmail.com")).thenReturn(true);
        assertThrows(OAuth2AuthenticationException.class, () -> service.authenticate(identity("different-id", "example@gmail.com", true)));
        verify(users, never()).saveAndFlush(any());
    }

    @Test void rejectsChangedEmailForExistingSubject() {
        when(users.findByGoogleSubject("google-id")).thenReturn(Optional.of(
                AppUser.googleAccount("example@gmail.com", "hash", "creator", "google-id")));
        assertThrows(OAuth2AuthenticationException.class, () -> service.authenticate(identity("google-id", "new@gmail.com", true)));
        verify(users, never()).saveAndFlush(any());
    }

    @Test void concurrentDuplicateDoesNotLinkAccount() {
        when(users.saveAndFlush(any(AppUser.class))).thenThrow(new DataIntegrityViolationException("duplicate"));
        assertThrows(OAuth2AuthenticationException.class, () -> service.authenticate(identity("google-id", "example@gmail.com", true)));
    }
}
