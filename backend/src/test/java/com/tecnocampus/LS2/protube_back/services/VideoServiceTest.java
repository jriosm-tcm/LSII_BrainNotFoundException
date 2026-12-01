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
    void shouldReturnEmptyListForEmptyStore() {
        VideoService videoService = new VideoService(store.toString(), new ObjectMapper());
        assertEquals(List.of(), videoService.getVideos());
    }
}
