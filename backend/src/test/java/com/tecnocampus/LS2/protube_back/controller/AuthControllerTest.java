package com.tecnocampus.LS2.protube_back.controller;

import com.tecnocampus.LS2.protube_back.services.AuthService;
import com.tecnocampus.LS2.protube_back.services.CreatorIdentityService;
import com.tecnocampus.LS2.protube_back.users.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import java.util.Map;
import java.util.Optional;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AuthControllerTest {
    @Test
    void registrationRespondsCreated() {
        AuthService service = mock(AuthService.class);
        when(service.register("person@example.com", "password123", "person_123"))
                .thenReturn(Optional.of("person@example.com"));
        var result = new AuthController(service, mock(CreatorIdentityService.class))
                .register(new AuthController.Registration("person@example.com", "password123", "person_123"));
        assertEquals(201, result.getStatusCode().value());
        assertEquals(Map.of("email", "person@example.com"), result.getBody());
    }

    @Test
    void meReturnsPrivateEmailAndPublicCreatorName() {
        AuthService service = mock(AuthService.class);
        CreatorIdentityService identities = mock(CreatorIdentityService.class);
        Authentication user = mock(Authentication.class);
        when(user.getName()).thenReturn("person@example.com");
        when(identities.handleFor("person@example.com")).thenReturn("creator-12");
        assertEquals(Map.of("email", "person@example.com", "publicName", "creator-12"),
                new AuthController(service, identities).me(user));
    }

    @Test void duplicateEmailIsRejected() {
        UserRepository repository = mock(UserRepository.class);
        when(repository.existsByEmailIgnoreCase("test@example.com")).thenReturn(true);
        AuthController controller = new AuthController(
                new AuthService(repository, new BCryptPasswordEncoder()),
                mock(CreatorIdentityService.class));
        var response = controller.register(new AuthController.Registration("TEST@example.com", "password123", "test_123"));
        assertEquals(HttpStatus.CONFLICT, response.getStatusCode());
        verify(repository, never()).saveAndFlush(any());
    }
}
