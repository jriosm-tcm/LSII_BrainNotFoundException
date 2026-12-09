package com.tecnocampus.LS2.protube_back.services;

import com.tecnocampus.LS2.protube_back.users.AppUser;
import com.tecnocampus.LS2.protube_back.users.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;

import java.io.FileNotFoundException;
import java.io.IOException;
import java.nio.file.Path;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class AvatarServiceTest {
    @TempDir Path store;
    private UserRepository users;
    private AvatarService avatars;

    @BeforeEach
    void init() {
        users = mock(UserRepository.class);
        avatars = new AvatarService(store.toString(), users);
    }

    @Test
    void uploadsValidPngAndPersistsUserUrl() throws IOException {
        AppUser user = new AppUser("creator@example.com", "hashed-password");
        when(users.findByEmailIgnoreCase(user.getEmail())).thenReturn(Optional.of(user));
        byte[] png = new byte[] { (byte) 137, 80, 78, 71, 13, 10, 26, 10, 0 };
        MockMultipartFile file = new MockMultipartFile("file", "avatar.png", "image/png", png);
        String url = avatars.upload(user.getEmail(), file);
        assertTrue(url.startsWith("/api/profile/avatar/"));
        String name = url.substring("/api/profile/avatar/".length());
        assertTrue(avatars.read(name).exists());
        assertEquals(MediaType.IMAGE_PNG, avatars.mediaType(name));
        verify(users).save(user);
    }

    @Test
    void rejectsSpoofedOrEmptyUploads() {
        MockMultipartFile malformed = new MockMultipartFile("file", "fake.png", "image/png", "not a PNG".getBytes());
        assertThrows(IllegalArgumentException.class, () -> avatars.upload("creator@example.com", malformed));
        assertThrows(IllegalArgumentException.class, () -> avatars.upload("creator@example.com",
                new MockMultipartFile("file", "empty.png", "image/png", new byte[0])));
        verifyNoInteractions(users);
    }

    @Test
    void preventsReadingUnauthorizedPathsOrMissingAvatars() {
        assertThrows(FileNotFoundException.class, () -> avatars.read("../../secret.txt"));
        assertThrows(FileNotFoundException.class,
                () -> avatars.read("00000000-0000-0000-0000-000000000000.png"));
        assertEquals(MediaType.IMAGE_JPEG, avatars.mediaType("image.jpg"));
    }

    @Test
    void rejectsImageIfUserDoesNotExist() {
        byte[] png = new byte[] { (byte) 137, 80, 78, 71, 13, 10, 26, 10, 0 };
        MockMultipartFile file = new MockMultipartFile("file", "avatar.png", "image/png", png);
        assertThrows(IllegalArgumentException.class,
                () -> avatars.upload("missing@example.com", file));
    }

    @Test
    void jpegReplacementDeletesPreviousOwnedAvatar() throws IOException {
        var user = new AppUser("owner@example.com", "hash");
        when(users.findByEmailIgnoreCase(user.getEmail())).thenReturn(Optional.of(user));
        byte[] png = {(byte) 137, 80, 78, 71, 13, 10, 26, 10};
        String oldUrl = avatars.upload(user.getEmail(), new MockMultipartFile("file", "a.png", "image/png", png));
        String oldName = oldUrl.substring(oldUrl.lastIndexOf('/') + 1);
        byte[] jpeg = {(byte) 255, (byte) 216, (byte) 255, 0};
        String newUrl = avatars.upload(user.getEmail(), new MockMultipartFile("file", "a.jpg", "image/jpeg", jpeg));
        String newName = newUrl.substring(newUrl.lastIndexOf('/') + 1);
        assertTrue(newName.endsWith(".jpg"));
        assertEquals(MediaType.IMAGE_JPEG, avatars.mediaType(newName));
        assertTrue(avatars.read(newName).exists());
        assertThrows(FileNotFoundException.class, () -> avatars.read(oldName));
    }

    @Test
    void rejectsNullOversizedAndShortImageBeforePersistence() {
        var oversized = mock(org.springframework.web.multipart.MultipartFile.class);
        when(oversized.getSize()).thenReturn(2L * 1024 * 1024 + 1);
        assertThrows(IllegalArgumentException.class, () -> avatars.upload("owner", null));
        assertThrows(IllegalArgumentException.class, () -> avatars.upload("owner", oversized));
        assertThrows(IllegalArgumentException.class, () -> avatars.upload("owner",
                new MockMultipartFile("file", "short.jpg", "image/jpeg", new byte[]{1, 2})));
        verifyNoInteractions(users);
    }

    @Test
    void databaseFailureRemovesNewAvatarFile() throws IOException {
        var user = new AppUser("owner@example.com", "hash");
        when(users.findByEmailIgnoreCase(user.getEmail())).thenReturn(Optional.of(user));
        when(users.save(user)).thenThrow(new IllegalStateException("database unavailable"));
        byte[] jpeg = {(byte) 255, (byte) 216, (byte) 255};
        assertThrows(IllegalStateException.class, () -> avatars.upload(user.getEmail(),
                new MockMultipartFile("file", "a.jpg", "image/jpeg", jpeg)));
        try (var files = java.nio.file.Files.list(store.resolve("avatars"))) {
            assertEquals(0, files.count());
        }
    }
}
