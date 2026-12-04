package com.tecnocampus.LS2.protube_back.services;

import com.tecnocampus.LS2.protube_back.users.AppUser;
import com.tecnocampus.LS2.protube_back.users.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class ProfileServiceTest {
    private UserRepository users;
    private ProfileService profiles;

    @BeforeEach
    void init() {
        users = mock(UserRepository.class);
        profiles = new ProfileService(users);
    }

    @Test
    void readsOnlyPublicProfileFields() {
        AppUser user = new AppUser("creator@example.com", "hashed-password");
        user.setDescription("My videos");
        when(users.findByEmailIgnoreCase("creator@example.com")).thenReturn(Optional.of(user));
        ProfileService.Profile profile = profiles.findByEmail("creator@example.com").orElseThrow();
        assertEquals("creator@example.com", profile.email());
        assertEquals("My videos", profile.description());
        assertEquals("", profile.avatarUrl());
    }

    @Test
    void updatesDescriptionWithoutReplacingAvatar() {
        AppUser user = new AppUser("creator@example.com", "hash");
        user.setAvatarUrl("/api/profile/avatar/previous.png");
        when(users.findByEmailIgnoreCase("creator@example.com")).thenReturn(Optional.of(user));
        when(users.saveAndFlush(any(AppUser.class))).thenAnswer(invocation -> invocation.getArgument(0));
        ProfileService.Profile profile = profiles.update("creator@example.com", "New bio", "creator_123").orElseThrow();
        assertEquals("New bio", profile.description());
        assertEquals("/api/profile/avatar/previous.png", profile.avatarUrl());
        verify(users).saveAndFlush(user);
    }

    @Test
    void missingProfileReturnsEmptyWithoutWriting() {
        assertTrue(profiles.findByEmail("not-found@example.com").isEmpty());
        assertTrue(profiles.update("not-found@example.com", "", "missing_user").isEmpty());
        verify(users, never()).saveAndFlush(any(AppUser.class));
    }
}
