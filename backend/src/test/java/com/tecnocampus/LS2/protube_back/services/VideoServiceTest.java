package com.tecnocampus.LS2.protube_back.services;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import java.nio.file.Files;
import java.nio.file.Path;
import java.io.IOException;
import java.util.List;
import java.util.Map;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.access.AccessDeniedException;

class VideoServiceTest {
    @TempDir
    Path store;

    @Test
    void shouldGoToFolderVideos() throws IOException {
        ObjectMapper mapper = new ObjectMapper();
        VideoService videoService = new VideoService(store.toString(), mapper);
        for (String id : List.of("1", "2")) {
            mapper.writeValue(store.resolve(id + ".json").toFile(),
                    Map.of("title", "video" + id, "user", "user@example.com"));
            Files.createFile(store.resolve(id + ".mp4"));
        }
        mapper.writeValue(store.resolve("3.json").toFile(), Map.of("title", "missing media"));
        assertEquals(List.of("video1", "video2"),
                videoService.getVideos().stream().map(video -> video.get("title")).toList());
    }

    @Test
    void onlyOwnerCanReplaceThumbnail() throws IOException {
        ObjectMapper mapper = new ObjectMapper();
        VideoService service = new VideoService(store.toString(), mapper);
        mapper.writeValue(store.resolve("12.json").toFile(),
                Map.of("title", "Test", "user", "creator@example.com"));
        Files.createFile(store.resolve("12.mp4"));

        byte[] webp = new byte[] { 'R', 'I', 'F', 'F', 0, 0, 0, 0, 'W', 'E', 'B', 'P', 0 };
        MockMultipartFile file = new MockMultipartFile("file", "cover.webp", "image/webp", webp);
        assertThrows(AccessDeniedException.class,
                () -> service.replaceThumbnail("12", "stranger@example.com", file));
        assertEquals("/media/12.webp",
                service.replaceThumbnail("12", "creator@example.com", file).get("thumbnailUrl"));
        assertTrue(Files.isRegularFile(store.resolve("12.webp")));
    }

    @Test
    void ownerCanEditCategoryAndTagsWithoutLosingOtherMetadata() throws IOException {
        ObjectMapper mapper = new ObjectMapper();
        VideoService service = new VideoService(store.toString(), mapper);
        mapper.writeValue(store.resolve("42.json").toFile(), Map.of(
                "title", "Original", "user", "creator@example.com",
                "meta", Map.of("description", "Before", "source", "videoGrabber")));
        Files.createFile(store.resolve("42.mp4"));

        service.updateMetadata("42", "creator@example.com", "Updated", "After",
                List.of("Gaming", "Tutorial"), "Education");

        Map<String, Object> video = service.getVideos().get(0);
        assertEquals("Updated", video.get("title"));
        assertEquals("Education", video.get("category"));
        assertEquals(List.of("Gaming", "Tutorial"), video.get("tags"));
        assertEquals("videoGrabber", mapper.readTree(store.resolve("42.json").toFile())
                .path("meta").path("source").asText());
        assertEquals(1, service.searchVideos("education").size());
        assertEquals(1, service.searchVideos("tutorial").size());
    }

    @Test
    void unauthorizedUserCannotEditMetadata() throws IOException {
        ObjectMapper mapper = new ObjectMapper();
        VideoService service = new VideoService(store.toString(), mapper);
        mapper.writeValue(store.resolve("5.json").toFile(),
                Map.of("title", "Original", "user", "creator@example.com"));
        Files.createFile(store.resolve("5.mp4"));
        assertThrows(AccessDeniedException.class,
                () -> service.updateMetadata("5", "other@example.com", "Unauthorized", "",
                        List.of("hack"), "Gaming"));
        assertEquals("Original", mapper.readTree(store.resolve("5.json").toFile()).path("title").asText());
    }

    @Test
    void invalidTagsAreRejected() throws IOException {
        ObjectMapper mapper = new ObjectMapper();
        VideoService service = new VideoService(store.toString(), mapper);
        mapper.writeValue(store.resolve("7.json").toFile(),
                Map.of("title", "Original", "user", "creator@example.com"));
        Files.createFile(store.resolve("7.mp4"));
        assertThrows(IllegalArgumentException.class,
                () -> service.updateMetadata("7", "creator@example.com", "Title", "",
                        java.util.Collections.nCopies(11, "tag"), "Music"));
    }

    @Test
    void existingVideosWithoutCategoryDefaultToOther() throws IOException {
        ObjectMapper mapper = new ObjectMapper();
        VideoService service = new VideoService(store.toString(), mapper);
        mapper.writeValue(store.resolve("9.json").toFile(),
                Map.of("title", "Legacy", "user", "old@example.com"));
        Files.createFile(store.resolve("9.mp4"));
        Map<String, Object> video = service.getVideos().get(0);
        assertEquals("Other", video.get("category"));
        assertEquals(List.of(), video.get("tags"));
        service.updateMetadata("9", "old@example.com", "Legacy", "Updated");
        assertEquals("Other", service.getVideos().get(0).get("category"));
    }

    @Test
    void shouldReturnEmptyListForEmptyStore() {
        VideoService videoService = new VideoService(store.toString(), new ObjectMapper());
        assertEquals(List.of(), videoService.getVideos());
    }
}
