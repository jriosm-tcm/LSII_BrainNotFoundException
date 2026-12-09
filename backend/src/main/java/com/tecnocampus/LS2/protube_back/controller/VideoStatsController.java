package com.tecnocampus.LS2.protube_back.controller;

import com.tecnocampus.LS2.protube_back.services.VideoStatsService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.io.FileNotFoundException;
import java.io.IOException;
import java.util.Map;

@RestController
@RequestMapping("/api/videos/{videoId}/stats")
public class VideoStatsController {
    private final VideoStatsService stats;

    public VideoStatsController(VideoStatsService stats) {
        this.stats = stats;
    }

    @GetMapping
    public ResponseEntity<?> stats(@PathVariable String videoId) {
        return stats.stats(videoId)
                .<ResponseEntity<?>>map(summary -> ResponseEntity.ok(Map.of("views", summary.views(), "comments", summary.comments())))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/studio")
    public ResponseEntity<?> creatorStats(@PathVariable String videoId, Authentication authentication) throws IOException {
        if (authentication == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        try {
            var result = stats.creatorStats(videoId, authentication.getName());
            return ResponseEntity.ok(Map.of("views", result.views(), "comments", result.comments(),
                    "viewsLast28Days", result.viewsLast28Days(), "dailyViews", result.dailyViews(),
                    "timezone", result.timezone()));
        } catch (FileNotFoundException ex) {
            return ResponseEntity.notFound().build();
        } catch (AccessDeniedException ex) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PostMapping("/view")
    public ResponseEntity<?> view(@PathVariable String videoId, HttpServletRequest request) {
        // Nginx overwrites X-Real-IP at the public edge; backend is internal to Docker.
        String remote = request.getHeader("X-Real-IP");
        if (remote == null || remote.isBlank()) remote = request.getRemoteAddr();
        return stats.recordView(videoId, remote)
                .<ResponseEntity<?>>map(count -> ResponseEntity.ok(Map.of("views", count)))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
