package com.tecnocampus.LS2.protube_back.controller;

import com.tecnocampus.LS2.protube_back.comments.VideoCommentRepository;
import com.tecnocampus.LS2.protube_back.services.VideoService;
import com.tecnocampus.LS2.protube_back.stats.VideoView;
import com.tecnocampus.LS2.protube_back.stats.VideoViewRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpServletRequest;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;
import java.io.FileNotFoundException;
import java.io.IOException;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/videos/{videoId}/stats")
public class VideoStatsController {
    private final VideoViewRepository views;
    private final VideoCommentRepository comments;
    private final VideoService videos;

    // Simple per-video, per-client cooldown to prevent repeated requests inflating counts.
    // In-memory protection is intentionally bounded; production-scale analytics should use Redis or DB deduplication.
    private final ConcurrentHashMap<String, Long> recentViews = new ConcurrentHashMap<>();
    private static final long VIEW_COOLDOWN_NANOS = TimeUnit.MINUTES.toNanos(2);
    private static final int MAX_TRACKED_CLIENTS = 10000;

    public VideoStatsController(VideoViewRepository views, VideoCommentRepository comments, VideoService videos) {
        this.views = views;
        this.comments = comments;
        this.videos = videos;
    }

    private boolean exists(String id) {
        return videos.videoExists(id);
    }

    @GetMapping
    public ResponseEntity<?> stats(@PathVariable String videoId) {
        if (!exists(videoId)) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(Map.of("views", views.countByVideoId(videoId),
                "comments", comments.countByVideoId(videoId)));
    }

    @GetMapping("/studio")
    public ResponseEntity<?> creatorStats(@PathVariable String videoId, Authentication authentication) throws IOException {
        if (authentication == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        try {
            videos.verifyOwner(videoId, authentication.getName());
        } catch (FileNotFoundException exception) {
            return ResponseEntity.notFound().build();
        } catch (AccessDeniedException exception) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        } catch (IllegalArgumentException exception) {
            return ResponseEntity.badRequest().build();
        }
        LocalDate firstDay = LocalDate.now(ZoneOffset.UTC).minusDays(27);
        var recent = views.findByVideoIdAndCreatedAtGreaterThanEqual(
                videoId, firstDay.atStartOfDay().toInstant(ZoneOffset.UTC));
        Map<LocalDate, Long> counts = recent.stream().filter(view -> view.getCreatedAt() != null)
                .collect(Collectors.groupingBy(view -> view.getCreatedAt().atZone(ZoneOffset.UTC).toLocalDate(),
                        Collectors.counting()));
        List<Map<String, Object>> daily = new ArrayList<>();
        long recentViews = 0;
        for (int day = 0; day < 28; day++) {
            LocalDate date = firstDay.plusDays(day);
            long count = counts.getOrDefault(date, 0L);
            recentViews += count;
            daily.add(Map.of("date", date.toString(), "views", count));
        }
        return ResponseEntity.ok(Map.of(
                "views", views.countByVideoId(videoId),
                "comments", comments.countByVideoId(videoId),
                "viewsLast28Days", recentViews,
                "dailyViews", daily,
                "timezone", "UTC"
        ));
    }

    @PostMapping("/view")
    public ResponseEntity<?> view(@PathVariable String videoId, HttpServletRequest request) {
        if (!exists(videoId)) return ResponseEntity.notFound().build();
        // Nginx overwrites X-Real-IP at the public edge; backend is internal to Docker.
        String remote = request.getHeader("X-Real-IP");
        if (remote == null || remote.isBlank()) remote = request.getRemoteAddr();
        String key = videoId + ":" + remote;
        long now = System.nanoTime();
        synchronized (recentViews) {
            if (recentViews.size() >= MAX_TRACKED_CLIENTS) {
                recentViews.entrySet().removeIf(entry -> now - entry.getValue() >= VIEW_COOLDOWN_NANOS);
                if (recentViews.size() >= MAX_TRACKED_CLIENTS) recentViews.clear();
            }
            Long previous = recentViews.get(key);
            if (previous == null || now - previous >= VIEW_COOLDOWN_NANOS) {
                views.save(new VideoView(videoId));
                recentViews.put(key, now);
            }
        }
        return ResponseEntity.ok(Map.of("views", views.countByVideoId(videoId)));
    }
}
