package com.tecnocampus.LS2.protube_back.controller;

import com.tecnocampus.LS2.protube_back.library.SavedVideo;
import com.tecnocampus.LS2.protube_back.library.SavedVideoRepository;
import com.tecnocampus.LS2.protube_back.videos.VideoMetadataRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Locale;
import java.util.Map;

@RestController
@RequestMapping("/api/library")
public class LibraryController {
    private final SavedVideoRepository saved;
    private final VideoMetadataRepository videos;

    public LibraryController(SavedVideoRepository saved, VideoMetadataRepository videos) {
        this.saved = saved;
        this.videos = videos;
    }

    private static String validatedCollection(String collection) {
        if (!collection.equals("liked") && !collection.equals("watch-later")) {
            throw new IllegalArgumentException("Unknown video list");
        }
        return collection;
    }

    @GetMapping("/{collection}")
    public ResponseEntity<?> list(@PathVariable String collection, Authentication authentication) {
        try {
            String name = validatedCollection(collection);
            String owner = authentication.getName().toLowerCase(Locale.ROOT);
            List<String> videoIds = saved.findByOwnerEmailAndCollectionOrderByIdDesc(owner, name)
                    .stream().map(SavedVideo::getVideoId).toList();
            return ResponseEntity.ok(Map.of("videoIds", videoIds));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        }
    }

    @PostMapping("/{collection}/{videoId}")
    @Transactional
    public ResponseEntity<?> toggle(@PathVariable String collection,
                                    @PathVariable String videoId, Authentication authentication) {
        try {
            String name = validatedCollection(collection);
            if (!videos.existsById(videoId)) return ResponseEntity.notFound().build();
            String owner = authentication.getName().toLowerCase(Locale.ROOT);
            var existing = saved.findByOwnerEmailAndCollectionAndVideoId(owner, name, videoId);
            if (existing.isPresent()) {
                saved.delete(existing.get());
                return ResponseEntity.ok(Map.of("saved", false));
            }
            saved.save(new SavedVideo(owner, name, videoId));
            return ResponseEntity.ok(Map.of("saved", true));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        }
    }
}
