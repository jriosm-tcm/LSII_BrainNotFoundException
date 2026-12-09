package com.tecnocampus.LS2.protube_back.controller;

import com.tecnocampus.LS2.protube_back.services.VideoService;
import com.tecnocampus.LS2.protube_back.services.CreatorIdentityService;
import org.springframework.security.core.Authentication;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import java.util.List;
import java.util.Map;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class VideosControllerTest {
    @InjectMocks
    VideosController videosController;

    @Mock
    VideoService videoService;

    @Mock
    CreatorIdentityService identities;

    @Test
    void getVideos() {
        List<Map<String, Object>> videos = List.of(
                Map.of("id", "1", "title", "video 1"),
                Map.of("id", "2", "title", "video 2"));
        when(videoService.getVideos()).thenReturn(videos);
        assertEquals(videos, videosController.getVideos().getBody());
    }
    @Test
    void publicCatalogUsesCreatorHandleAndNeverLeaksLoginEmail() {
        Map<String, Object> internal = Map.of("id", "7", "title", "Tutorial",
                "channel", "real@example.com");
        when(videoService.getVideos()).thenReturn(List.of(internal));
        when(identities.handlesFor(List.of("real@example.com"))).thenReturn(Map.of("real@example.com", "creator_123"));

        List<Map<String, Object>> output = videosController.getVideos().getBody();
        assertEquals("creator_123", output.get(0).get("channel"));
        assertFalse(output.toString().contains("real@example.com"));
        // Masking public responses must never rewrite the persisted/internal owner.
        assertEquals("real@example.com", internal.get("channel"));
    }

    @Test
    void privateVideoListFiltersByAccountButReturnsPublicHandle() {
        Authentication authentication = mock(Authentication.class);
        when(authentication.getName()).thenReturn("real@example.com");
        when(videoService.getVideosByOwner("real@example.com")).thenReturn(
                List.of(Map.of("id", "7", "channel", "real@example.com")));
        when(identities.handlesFor(List.of("real@example.com"))).thenReturn(Map.of("real@example.com", "creator_123"));

        var response = videosController.myVideos(authentication);
        assertEquals("creator_123", response.getBody().get(0).get("channel"));
        verify(videoService).getVideosByOwner("real@example.com");
    }


    private Authentication owner() {
        Authentication authentication = mock(Authentication.class);
        when(authentication.getName()).thenReturn("owner@example.com");
        return authentication;
    }

    @Test
    void uploadPassesTrimmedTagsAndReturnsCreated() throws Exception {
        var file = new org.springframework.mock.web.MockMultipartFile("file", new byte[]{1});
        var auth = owner();
        when(videoService.uploadVideo(file, "Title", "", "owner@example.com", List.of("java", "spring"), "Education"))
                .thenReturn(Map.of("id", "7", "title", "Title"));
        assertEquals(201, videosController.upload(file, "Title", "", "java, spring", "Education", auth).getStatusCode().value());
        when(videoService.uploadVideo(file, "Title", "", "owner@example.com", List.of(), "Other"))
                .thenThrow(new IllegalArgumentException("Invalid MP4"));
        assertEquals(400, videosController.upload(file, "Title", "", null, "Other", auth).getStatusCode().value());
    }

    @Test
    void metadataMapsBusinessErrorsToHttpStatuses() throws Exception {
        var auth = owner();
        var input = new VideosController.MetadataUpdate("Title", "", List.of(), "Other");
        when(videoService.updateMetadata("7", "owner@example.com", "Title", "", List.of(), "Other"))
                .thenReturn(Map.of("id", "7"))
                .thenThrow(new java.io.FileNotFoundException())
                .thenThrow(new org.springframework.security.access.AccessDeniedException("Not owner"))
                .thenThrow(new IllegalArgumentException("Invalid title"));
        for (int status : new int[]{200, 404, 403, 400})
            assertEquals(status, videosController.updateMetadata("7", input, auth).getStatusCode().value());
    }

    @Test
    void thumbnailMapsBusinessErrorsToHttpStatuses() throws Exception {
        var auth = owner();
        var file = new org.springframework.mock.web.MockMultipartFile("file", new byte[]{1});
        when(videoService.replaceThumbnail("7", "owner@example.com", file))
                .thenReturn(Map.of("thumbnailUrl", "/media/7.webp"))
                .thenThrow(new java.io.FileNotFoundException())
                .thenThrow(new org.springframework.security.access.AccessDeniedException("Not owner"))
                .thenThrow(new IllegalArgumentException("Invalid WebP"));
        for (int status : new int[]{200, 404, 403, 400})
            assertEquals(status, videosController.thumbnail("7", file, auth).getStatusCode().value());
    }

    @Test
    void searchMasksUnknownCreatorAndPreservesResults() {
        when(videoService.searchVideos("java")).thenReturn(List.of(Map.of("id", "7", "channel", "unknown@example.com")));
        when(identities.handlesFor(List.of("unknown@example.com"))).thenReturn(Map.of());
        var result = videosController.searchVideos("java").getBody();
        assertEquals("Legacy creator", result.getFirst().get("channel"));
        assertFalse(result.toString().contains("@example.com"));
    }
}
