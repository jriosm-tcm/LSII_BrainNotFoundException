package com.tecnocampus.LS2.protube_back.services;

import com.tecnocampus.LS2.protube_back.users.AppUser;
import com.tecnocampus.LS2.protube_back.users.UserRepository;
import org.junit.jupiter.api.Test;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class CreatorIdentityServiceTest {
    @Test
    void publicCreatorNameUsesStableDatabaseIdWithoutLeakingEmail() {
        UserRepository users = mock(UserRepository.class);
        AppUser account = mock(AppUser.class);
        when(account.getId()).thenReturn(123L);
        when(users.findByEmailIgnoreCase("private@example.com")).thenReturn(Optional.of(account));
        CreatorIdentityService identities = new CreatorIdentityService(users);
        assertEquals("creator-123", identities.handleFor("private@example.com"));
        assertFalse(identities.handleFor("private@example.com").contains("@"));
    }

    @Test
    void publicProfileLookupNeverResolvesEmailAddresses() {
        UserRepository users = mock(UserRepository.class);
        CreatorIdentityService identities = new CreatorIdentityService(users);
        assertTrue(identities.findByHandle("private@example.com").isEmpty());
        assertTrue(identities.findByHandle("../../etc/passwd").isEmpty());
        assertTrue(identities.findByHandle("creator-99999999999999999999999999999").isEmpty());
        verifyNoInteractions(users);
    }

    @Test
    void publicHandleResolvesById() {
        UserRepository users = mock(UserRepository.class);
        AppUser account = mock(AppUser.class);
        when(users.findById(123L)).thenReturn(Optional.of(account));
        assertEquals(Optional.of(account), new CreatorIdentityService(users).findByHandle("creator-123"));
    }
}
