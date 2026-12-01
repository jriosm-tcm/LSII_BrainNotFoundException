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

    public VideoStatsController(VideoViewRepository views, VideoCommentRepository comments, VideoService videos) {
        this.views = views;
        this.comments = comments;
        this.videos = videos;
    }

    private boolean exists(String id) {
        return videos.getVideos().stream().anyMatch(v -> id.equals(v.get("id")));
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
    public ResponseEntity<?> view(@PathVariable String videoId) {
        if (!exists(videoId)) return ResponseEntity.notFound().build();
        views.save(new VideoView(videoId));
        return ResponseEntity.ok(Map.of("views", views.countByVideoId(videoId)));
    }
}
