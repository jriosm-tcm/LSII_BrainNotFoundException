package com.tecnocampus.LS2.protube_back.services;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tecnocampus.LS2.protube_back.videos.VideoMetadata;
import com.tecnocampus.LS2.protube_back.videos.VideoMetadataRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.access.AccessDeniedException;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class VideoServiceTest {
    @TempDir Path store;

    private final ObjectMapper mapper = new ObjectMapper();
    private final Map<String, VideoMetadata> database = new HashMap<>();
    private VideoService service;

    @BeforeEach
    void init() {
        VideoMetadataRepository repository = mock(VideoMetadataRepository.class);
        lenient().when(repository.findAll()).thenAnswer(invocation -> new ArrayList<>(database.values()));
        lenient().when(repository.findByOwnerIgnoreCase(any(String.class))).thenAnswer(invocation -> database.values().stream()
                .filter(video -> video.getOwner().equalsIgnoreCase(invocation.getArgument(0))).toList());
        lenient().when(repository.existsById(any(String.class)))
                .thenAnswer(invocation -> database.containsKey(invocation.getArgument(0)));
        lenient().when(repository.findById(any(String.class)))
                .thenAnswer(invocation -> Optional.ofNullable(database.get(invocation.getArgument(0))));
        lenient().when(repository.saveAndFlush(any(VideoMetadata.class))).thenAnswer(invocation -> {
            VideoMetadata metadata = invocation.getArgument(0);
            database.put(metadata.getId(), metadata);
            return metadata;
        });
        service = new VideoService(store.toString(), mapper, repository);
    }

    private void legacy(String id, String title, String owner) throws IOException {
        mapper.writeValue(store.resolve(id + ".json").toFile(), Map.of(
                "title", title, "user", owner,
                "meta", Map.of("description", "Original description")));
        Files.createFile(store.resolve(id + ".mp4"));
    }

    @Test
    void importsLegacyVideosAndIgnoresMissingMedia() throws IOException {
        legacy("1", "video1", "creator@example.com");
        legacy("2", "video2", "creator@example.com");
        mapper.writeValue(store.resolve("3.json").toFile(), Map.of("title", "missing media"));
        service.importLegacyMetadata();
        assertEquals(2, database.size());
        assertEquals(List.of("video1", "video2"),
                service.getVideos().stream().map(video -> video.get("title")).toList());
        assertEquals("Other", service.getVideos().get(0).get("category"));
    }

    @Test
    void preservesEditsAcrossRepeatedLegacyImports() throws IOException {
        legacy("42", "Original", "creator@example.com");
        service.importLegacyMetadata();
        service.updateMetadata("42", "creator@example.com", "Updated", "Changed",
                List.of("Gaming", "Tutorial"), "Education");
        service.importLegacyMetadata();
        assertEquals("Updated", service.getVideos().get(0).get("title"));
        assertEquals("Education", service.getVideos().get(0).get("category"));
        assertEquals(List.of("Gaming", "Tutorial"), service.getVideos().get(0).get("tags"));
        assertEquals("Original", mapper.readTree(store.resolve("42.json").toFile()).path("title").asText(),
                "The old JSON must remain untouched for backup.");
        assertEquals(1, service.searchVideos("education").size());
        assertEquals(1, service.searchVideos("tutorial").size());
    }

    @Test
    void onlyOwnerMayEditVideoMetadata() throws IOException {
        legacy("5", "Original", "creator@example.com");
        service.importLegacyMetadata();
        assertThrows(AccessDeniedException.class,
                () -> service.updateMetadata("5", "stranger@example.com", "Changed", "Bad",
                        List.of("wrong"), "Music"));
        assertEquals("Original", service.getVideos().get(0).get("title"));
    }

    @Test
    void rejectsInvalidTags() throws IOException {
        legacy("7", "Original", "creator@example.com");
        service.importLegacyMetadata();
        assertThrows(IllegalArgumentException.class,
                () -> service.updateMetadata("7", "creator@example.com", "Updated", "",
                        java.util.Collections.nCopies(11, "tag"), "Music"));
    }

    @Test
    void ownerCanReplaceThumbnail() throws IOException {
        legacy("12", "Original", "creator@example.com");
        service.importLegacyMetadata();
        byte[] webp = new byte[] { 'R', 'I', 'F', 'F', 0, 0, 0, 0, 'W', 'E', 'B', 'P', 0 };
        MockMultipartFile file = new MockMultipartFile("file", "cover.webp", "image/webp", webp);
        assertThrows(AccessDeniedException.class,
                () -> service.replaceThumbnail("12", "stranger@example.com", file));
        assertEquals("/media/12.webp",
                service.replaceThumbnail("12", "creator@example.com", file).get("thumbnailUrl"));
        assertTrue(Files.isRegularFile(store.resolve("12.webp")));
    }

    @Test
    void importsLegacyTagsAndCategory() throws IOException {
        mapper.writeValue(store.resolve("8.json").toFile(),
                Map.of("title", "Tutorial", "user", "creator@example.com",
                        "meta", Map.of("description", "Hello", "tags", List.of("java", "spring"),
                                "category", "Education")));
        Files.createFile(store.resolve("8.mp4"));
        service.importLegacyMetadata();
        assertEquals(List.of("java", "spring"), service.getVideos().get(0).get("tags"));
        assertEquals("Education", service.getVideos().get(0).get("category"));
    }

    @Test
    void excludesVideoWithoutMp4FromListing() {
        database.put("9", new VideoMetadata("9", "Ghost", "creator@example.com", "", "Other", List.of()));
        assertEquals(List.of(), service.getVideos());
    }

    @Test
    void uploadsValidMp4AndPersistsTagsAndCategory() throws IOException {
        byte[] mp4 = new byte[] { 0, 0, 0, 20, 'f', 't', 'y', 'p', 'i', 's', 'o', 'm' };
        MockMultipartFile file = new MockMultipartFile("file", "tutorial.mp4", "video/mp4", mp4);
        var response = service.uploadVideo(file, "My Tutorial", "A guide", "creator@example.com",
                List.of("java", "spring"), "Education");
        String id = (String) response.get("id");
        assertTrue(Files.isRegularFile(store.resolve(id + ".mp4")));
        assertEquals(1, database.size());
        assertEquals("Education", service.getVideos().get(0).get("category"));
        assertEquals(List.of("java", "spring"), service.getVideos().get(0).get("tags"));
        assertEquals("creator@example.com", service.getVideos().get(0).get("channel"));
    }

    @Test
    void rejectsUnsupportedUploadWithoutPublishingAnything() throws IOException {
        MockMultipartFile invalid = new MockMultipartFile("file", "bad.mp4", "video/mp4", new byte[12]);
        assertThrows(IllegalArgumentException.class,
                () -> service.uploadVideo(invalid, "Title", "Description", "creator@example.com"));
        assertTrue(database.isEmpty());
        assertEquals(List.of(), service.getVideos());
    }

    @Test
    void rejectsEmptyTitleAndInvalidVideoMetadata() throws IOException {
        byte[] mp4 = new byte[] { 0, 0, 0, 20, 'f', 't', 'y', 'p', 'i', 's', 'o', 'm' };
        MockMultipartFile file = new MockMultipartFile("file", "example.mp4", "video/mp4", mp4);
        assertThrows(IllegalArgumentException.class,
                () -> service.uploadVideo(file, " ", "Description", "creator@example.com"));
        assertThrows(IllegalArgumentException.class,
                () -> service.uploadVideo(file, "Title", "Description", "creator@example.com",
                        List.of("tag"), "x".repeat(51)));
    }

    @Test
    void preservesTagsWhenLegacyClientEditsOnlyTitleAndDescription() throws IOException {
        legacy("10", "Old title", "creator@example.com");
        service.importLegacyMetadata();
        service.updateMetadata("10", "creator@example.com", "Updated", "Changed",
                List.of("software"), "Technology");
        service.updateMetadata("10", "creator@example.com", "Second update", "New text");
        var updated = service.getVideos().get(0);
        assertEquals("Second update", updated.get("title"));
        assertEquals(List.of("software"), updated.get("tags"));
        assertEquals("Technology", updated.get("category"));
    }

    @Test
    void rejectsEditingVideosThatDoNotExist() {
        assertThrows(java.io.FileNotFoundException.class,
                () -> service.updateMetadata("99999", "creator@example.com",
                        "Title", "Description"));
    }

    @Test
    void prioritizesExactTitlesInSearchResults() throws IOException {
        legacy("31", "java", "creator@example.com");
        legacy("32", "java tutorial", "creator@example.com");
        service.importLegacyMetadata();
        assertEquals(List.of("java", "java tutorial"),
                service.searchVideos("java").stream().map(video -> video.get("title")).toList());
        assertEquals(List.of(), service.searchVideos("does-not-exist"));
    }

    @Test
    void checksVideoExistenceByIdAndMp4WithoutEnumeratingCatalog() throws IOException {
        legacy("55", "Real video", "creator@example.com");
        service.importLegacyMetadata();
        assertTrue(service.videoExists("55"));
        assertFalse(service.videoExists("56"));
        assertFalse(service.videoExists("../55"));
        Files.delete(store.resolve("55.mp4"));
        assertFalse(service.videoExists("55"));
    }

    @Test
    void emptyDatabaseReturnsNoVideos() {
        assertEquals(List.of(), service.getVideos());
    }
}
