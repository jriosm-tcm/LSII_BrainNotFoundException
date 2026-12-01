package com.tecnocampus.LS2.protube_back.videos;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest
class VideoMetadataRepositoryTest {
    @Autowired private VideoMetadataRepository videos;

    @Test
    void persistsMetadataAndTagsInRelationalDatabase() {
        videos.saveAndFlush(new VideoMetadata("123", "Original title", "owner@example.com",
                "Description", "Technology", List.of("java", "spring")));
        VideoMetadata saved = videos.findById("123").orElseThrow();
        assertEquals("Original title", saved.getTitle());
        assertEquals("owner@example.com", saved.getOwner());
        assertEquals("Technology", saved.getCategory());
        assertEquals(List.of("java", "spring"), saved.getTags());

        saved.update("Edited title", "New description", "Education", List.of("tutorial"));
        videos.saveAndFlush(saved);
        VideoMetadata updated = videos.findById("123").orElseThrow();
        assertEquals("Edited title", updated.getTitle());
        assertEquals("New description", updated.getDescription());
        assertEquals(List.of("tutorial"), updated.getTags());
    }
}
