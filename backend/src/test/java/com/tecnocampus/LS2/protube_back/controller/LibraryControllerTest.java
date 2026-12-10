package com.tecnocampus.LS2.protube_back.controller;

import com.tecnocampus.LS2.protube_back.library.SavedVideo;
import com.tecnocampus.LS2.protube_back.library.SavedVideoRepository;
import com.tecnocampus.LS2.protube_back.videos.VideoMetadataRepository;
import com.tecnocampus.LS2.protube_back.videos.VideoMetadata;
import com.tecnocampus.LS2.protube_back.services.LibraryService;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;

import java.util.List;
import java.util.Optional;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class LibraryControllerTest {
    private final SavedVideoRepository saved = mock(SavedVideoRepository.class);
    private final VideoMetadataRepository videos = mock(VideoMetadataRepository.class);
    private final LibraryController controller = new LibraryController(new LibraryService(saved, videos));
    private final UsernamePasswordAuthenticationToken user =
            new UsernamePasswordAuthenticationToken("Alice@Example.com", "ignored");

    @Test
    void savingValidVideoIsScopedToLoggedInUser() {
        when(videos.findByIdForUpdate("v-42")).thenReturn(Optional.of(mock(VideoMetadata.class)));
        when(saved.findByOwnerEmailAndCollectionAndVideoId("alice@example.com", "liked", "v-42"))
                .thenReturn(Optional.empty());

        var response = controller.toggle("liked", "v-42", user);

        assertEquals(200, response.getStatusCode().value());
        assertEquals(Map.of("saved", true), response.getBody());
        var order = inOrder(videos, saved);
        order.verify(videos).findByIdForUpdate("v-42");
        order.verify(saved).findByOwnerEmailAndCollectionAndVideoId("alice@example.com", "liked", "v-42");
        order.verify(saved).save(argThat(entry -> entry.getVideoId().equals("v-42")));
    }

    @Test
    void togglingExistingEntryRemovesIt() {
        var existing = new SavedVideo("alice@example.com", "watch-later", "v-42");
        when(videos.findByIdForUpdate("v-42")).thenReturn(Optional.of(mock(VideoMetadata.class)));
        when(saved.findByOwnerEmailAndCollectionAndVideoId("alice@example.com", "watch-later", "v-42"))
                .thenReturn(Optional.of(existing));

        var response = controller.toggle("watch-later", "v-42", user);
        assertEquals(Map.of("saved", false), response.getBody());
        verify(saved).delete(existing);
    }

    @Test
    void listIsPrivateAndRejectsUnsupportedCollections() {
        when(saved.findByOwnerEmailAndCollectionOrderByIdDesc("alice@example.com", "liked"))
                .thenReturn(List.of(new SavedVideo("alice@example.com", "liked", "123")));
        assertEquals(Map.of("videoIds", List.of("123")), controller.list("liked", user).getBody());
        assertEquals(400, controller.list("other", user).getStatusCode().value());
        verify(saved, never()).findByOwnerEmailAndCollectionOrderByIdDesc("bob@example.com", "liked");
    }

    @Test
    void missingVideoCannotBeSaved() {
        when(videos.findByIdForUpdate("absent")).thenReturn(Optional.empty());
        assertEquals(404, controller.toggle("liked", "absent", user).getStatusCode().value());
        verifyNoInteractions(saved);
    }
}
