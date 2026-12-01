package com.tecnocampus.LS2.protube_back.services;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tecnocampus.LS2.protube_back.videos.VideoMetadata;
import com.tecnocampus.LS2.protube_back.videos.VideoMetadataRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.security.access.AccessDeniedException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class VideoMetadataTest {
    @TempDir Path directory;

    @Test
    void onlyOwnerCanEditVideo() throws Exception {
        Files.write(directory.resolve("123.mp4"), new byte[]{0});
        VideoMetadata metadata = new VideoMetadata("123", "Original", "owner@example.com", "old", "Other", List.of());
        VideoMetadataRepository repository = mock(VideoMetadataRepository.class);
        when(repository.findById("123")).thenReturn(Optional.of(metadata));
        when(repository.findAll()).thenReturn(List.of(metadata));
        when(repository.saveAndFlush(any(VideoMetadata.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
        VideoService service = new VideoService(directory.toString(), new ObjectMapper(), repository);
        assertThrows(AccessDeniedException.class, () ->
                service.updateMetadata("123", "other@example.com", "Changed", "new"));
        assertEquals("Original", service.getVideos().get(0).get("title"));
        service.updateMetadata("123", "owner@example.com", "Changed", "new");
        assertEquals("Changed", service.getVideos().get(0).get("title"));
        assertEquals("new", service.getVideos().get(0).get("description"));
        verify(repository).saveAndFlush(metadata);
    }
}
