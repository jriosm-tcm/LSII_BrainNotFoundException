package com.tecnocampus.LS2.protube_back.services;

import com.tecnocampus.LS2.protube_back.users.AppUser;
import com.tecnocampus.LS2.protube_back.users.UserRepository;
import org.junit.jupiter.api.Test;
import java.util.Optional;
import java.util.List;
import java.util.Map;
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
    void batchResolvesDistinctCaseInsensitiveOwnersAndNeverExposesUnknownEmails() {
        UserRepository users = mock(UserRepository.class);
        AppUser account = new AppUser("private@example.com", "hash", "public_name");
        when(users.findAllByNormalizedEmails(List.of("private@example.com", "unknown@example.com")))
                .thenReturn(List.of(account));
        var identities = new CreatorIdentityService(users);
        var result = identities.handlesFor(List.of("Private@example.com", "private@example.com",
                "private@example.com", "unknown@example.com"));
        assertEquals(Map.of("Private@example.com", "public_name", "private@example.com", "public_name",
                "unknown@example.com", "Legacy creator"), result);
        verify(users).findAllByNormalizedEmails(List.of("private@example.com", "unknown@example.com"));
        verifyNoMoreInteractions(users);
    }

    @Test
    void emptyBatchDoesNotQueryDatabase() {
        UserRepository users = mock(UserRepository.class);
        assertTrue(new CreatorIdentityService(users).handlesFor(List.of()).isEmpty());
        verifyNoInteractions(users);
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
