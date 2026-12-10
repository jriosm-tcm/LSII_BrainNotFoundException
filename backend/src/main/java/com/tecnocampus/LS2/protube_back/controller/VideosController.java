package com.tecnocampus.LS2.protube_back.controller;

import com.tecnocampus.LS2.protube_back.services.VideoService;
import com.tecnocampus.LS2.protube_back.services.CreatorIdentityService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.security.core.Authentication;
import org.springframework.http.HttpStatus;
import java.io.IOException;
import java.io.FileNotFoundException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/videos")
public class VideosController {

    @Autowired
    VideoService videoService;

    @Autowired
    CreatorIdentityService identities;

    @PostMapping(value = "/upload", consumes = "multipart/form-data")
    public ResponseEntity<?> upload(@RequestPart("file") MultipartFile file,
                                    @RequestPart("title") String title,
                                    @RequestPart(value = "description", required = false) String description,
                                    @RequestPart(value = "tags", required = false) String tags,
                                    @RequestPart(value = "category", required = false) String category,
                                    Authentication authentication) throws IOException {
        try {
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(videoService.uploadVideo(file, title, description, authentication.getName(), parseTags(tags), category));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(java.util.Map.of("error", ex.getMessage()));
        }
    }

    private static List<String> parseTags(String text) {
        if (text == null || text.isBlank()) return List.of();
        return java.util.Arrays.stream(text.split(",", -1)).map(String::trim).toList();
    }

    public record MetadataUpdate(@NotBlank @Size(max = 200) String title,
                                 @Size(max = 5000) String description,
                                 List<String> tags,
                                 @Size(max = 50) String category) {}

    @PutMapping("/{id}/metadata")
    public ResponseEntity<?> updateMetadata(@PathVariable String id,
                                            @Valid @RequestBody MetadataUpdate input,
                                            Authentication authentication) throws IOException {
        try {
            return ResponseEntity.ok(videoService.updateMetadata(id, authentication.getName(),
                    input.title(), input.description(), input.tags(), input.category()));
        } catch (FileNotFoundException ex) {
            return ResponseEntity.notFound().build();
        } catch (AccessDeniedException ex) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(java.util.Map.of("error", ex.getMessage()));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(java.util.Map.of("error", ex.getMessage()));
        }
    }

    @PostMapping(value = "/{id}/thumbnail", consumes = "multipart/form-data")
    public ResponseEntity<?> thumbnail(@PathVariable String id,
                                       @RequestPart("file") MultipartFile file,
                                       Authentication authentication) throws IOException {
        try {
            return ResponseEntity.ok(videoService.replaceThumbnail(id, authentication.getName(), file));
        } catch (FileNotFoundException ex) {
            return ResponseEntity.notFound().build();
        } catch (AccessDeniedException ex) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(java.util.Map.of("error", ex.getMessage()));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(java.util.Map.of("error", ex.getMessage()));
        }
    }

    /** Never serialize login emails into publicly accessible video responses. */
    private List<java.util.Map<String, Object>> publicVideos(List<java.util.Map<String, Object>> source) {
        var handles = identities.handlesFor(source.stream()
                .map(video -> video.get("channel")).filter(String.class::isInstance)
                .map(String.class::cast).toList());
        return source.stream().map(video -> {
            java.util.Map<String, Object> output = new java.util.HashMap<>(video);
            if (video.get("channel") instanceof String email)
                output.put("channel", handles.getOrDefault(email, "Legacy creator"));
            return output;
        }).toList();
    }

    @GetMapping("/mine")
    public ResponseEntity<List<java.util.Map<String, Object>>> myVideos(Authentication authentication) {
        return ResponseEntity.ok(publicVideos(videoService.getVideosByOwner(authentication.getName())));
    }

    @GetMapping("/search")
    public ResponseEntity<List<java.util.Map<String, Object>>> searchVideos(
            @RequestParam(name = "q", defaultValue = "") String query) {
        return ResponseEntity.ok(publicVideos(videoService.searchVideos(query)));
    }

    @GetMapping("")
    public ResponseEntity<List<java.util.Map<String, Object>>> getVideos() {
        return ResponseEntity.ok().body(publicVideos(videoService.getVideos()));

    }
}
