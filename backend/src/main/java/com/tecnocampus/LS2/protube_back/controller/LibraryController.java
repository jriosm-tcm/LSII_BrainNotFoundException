package com.tecnocampus.LS2.protube_back.controller;

import com.tecnocampus.LS2.protube_back.services.LibraryService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/library")
public class LibraryController {
    private final LibraryService library;

    public LibraryController(LibraryService library) {
        this.library = library;
    }

    @GetMapping("/{collection}")
    public ResponseEntity<?> list(@PathVariable String collection, Authentication authentication) {
        try {
            return ResponseEntity.ok(Map.of("videoIds", library.list(collection, authentication.getName())));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        }
    }

    @PostMapping("/{collection}/{videoId}")
    public ResponseEntity<?> toggle(@PathVariable String collection,
                                    @PathVariable String videoId, Authentication authentication) {
        try {
            return library.toggle(collection, videoId, authentication.getName())
                    .<ResponseEntity<?>>map(saved -> ResponseEntity.ok(Map.of("saved", saved)))
                    .orElseGet(() -> ResponseEntity.notFound().build());
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        }
    }
}
