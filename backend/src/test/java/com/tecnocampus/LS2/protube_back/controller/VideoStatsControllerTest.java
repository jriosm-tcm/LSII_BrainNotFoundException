package com.tecnocampus.LS2.protube_back.controller;

import com.tecnocampus.LS2.protube_back.comments.VideoCommentRepository;
import com.tecnocampus.LS2.protube_back.services.VideoService;
import com.tecnocampus.LS2.protube_back.services.VideoStatsService;
import com.tecnocampus.LS2.protube_back.stats.VideoView;
import com.tecnocampus.LS2.protube_back.stats.VideoViewRepository;
import org.junit.jupiter.api.BeforeEach;
import jakarta.servlet.http.HttpServletRequest;
import org.junit.jupiter.api.Test;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;

import java.io.FileNotFoundException;
import java.io.IOException;
import java.time.Instant;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class VideoStatsControllerTest {
    private VideoViewRepository views;
    private VideoCommentRepository comments;
    private VideoService videos;
    private VideoStatsController stats;
    private HttpServletRequest request;

    @BeforeEach
    void init() {
        views = mock(VideoViewRepository.class);
        comments = mock(VideoCommentRepository.class);
        videos = mock(VideoService.class);
        stats = new VideoStatsController(new VideoStatsService(views, comments, videos));
        request = mock(HttpServletRequest.class);
        when(request.getRemoteAddr()).thenReturn("192.0.2.1");
    }

    @Test
    void publicStatsRequireExistingVideo() {
        assertEquals(404, stats.stats("missing").getStatusCode().value());
        when(videos.videoExists("7")).thenReturn(true);
        when(views.countByVideoId("7")).thenReturn(12L);
        when(comments.countByVideoId("7")).thenReturn(3L);
        assertEquals(Map.of("views", 12L, "comments", 3L), stats.stats("7").getBody());
    }

    @Test
    void recordsAViewOnExistingVideo() {
        when(videos.videoExists("7")).thenReturn(true);
        when(views.countByVideoId("7")).thenReturn(5L);
        var response = stats.view("7", request);
        assertEquals(200, response.getStatusCode().value());
        assertEquals(Map.of("views", 5L), response.getBody());
        verify(views).save(any(VideoView.class));
        assertEquals(404, stats.view("missing", request).getStatusCode().value());
    }

    @Test
    void repeatedViewFromSameClientIsCountedOnlyOnce() {
        when(videos.videoExists("7")).thenReturn(true);
        assertEquals(200, stats.view("7", request).getStatusCode().value());
        assertEquals(200, stats.view("7", request).getStatusCode().value());
        verify(views, times(1)).save(any(VideoView.class));
        when(request.getRemoteAddr()).thenReturn("192.0.2.2");
        assertEquals(200, stats.view("7", request).getStatusCode().value());
        verify(views, times(2)).save(any(VideoView.class));
    }

    @Test
    void creatorAnalyticsRequireAuthenticatedOwner() throws IOException {
        assertEquals(401, stats.creatorStats("7", null).getStatusCode().value());
        Authentication auth = mock(Authentication.class);
        when(auth.getName()).thenReturn("intruder@example.com");
        doThrow(new AccessDeniedException("Not your video"))
                .when(videos).verifyOwner("7", "intruder@example.com");
        assertEquals(403, stats.creatorStats("7", auth).getStatusCode().value());
    }

    @Test
    void creatorAnalyticsReturn28DailyDataPointsAndCorrectTotals() throws IOException {
        Authentication auth = mock(Authentication.class);
        when(auth.getName()).thenReturn("creator@example.com");
        when(views.countByVideoId("7")).thenReturn(14L);
        when(comments.countByVideoId("7")).thenReturn(2L);
        when(views.findByVideoIdAndCreatedAtGreaterThanEqual(eq("7"), any(Instant.class)))
                .thenReturn(List.of(new VideoView("7"), new VideoView("7")));
        var response = stats.creatorStats("7", auth);
        assertEquals(200, response.getStatusCode().value());
        @SuppressWarnings("unchecked")
        Map<String, Object> body = (Map<String, Object>) response.getBody();
        assertNotNull(body);
        assertEquals(14L, body.get("views"));
        assertEquals(2L, body.get("comments"));
        assertEquals(2L, body.get("viewsLast28Days"));
        assertEquals(28, ((List<?>) body.get("dailyViews")).size());
        assertEquals("UTC", body.get("timezone"));
    }

    @Test
    void missingCreatorVideoReturns404() throws IOException {
        Authentication auth = mock(Authentication.class);
        when(auth.getName()).thenReturn("creator@example.com");
        doThrow(new FileNotFoundException("Missing"))
                .when(videos).verifyOwner("404", "creator@example.com");
        assertEquals(404, stats.creatorStats("404", auth).getStatusCode().value());
    }

    @Test
    void invalidCreatorVideoReturns400() throws IOException {
        Authentication auth = mock(Authentication.class);
        when(auth.getName()).thenReturn("creator@example.com");
        doThrow(new IllegalArgumentException("Invalid id"))
                .when(videos).verifyOwner("invalid", "creator@example.com");
        assertEquals(400, stats.creatorStats("invalid", auth).getStatusCode().value());
        verifyNoInteractions(views, comments);
    }

    @Test
    void proxyClientAddressSeparatesViewCooldowns() {
        when(videos.videoExists("7")).thenReturn(true);
        when(request.getHeader("X-Real-IP")).thenReturn("192.0.2.10", "192.0.2.10", "192.0.2.11");
        stats.view("7", request);
        stats.view("7", request);
        stats.view("7", request);
        verify(views, times(2)).save(any(VideoView.class));
    }
}
