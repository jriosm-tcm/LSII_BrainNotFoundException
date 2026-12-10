package com.tecnocampus.LS2.protube_back.controller;

import com.tecnocampus.LS2.protube_back.services.CommentService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/videos/{videoId}/comments")
public class CommentsController {
    private final CommentService comments;

    public CommentsController(CommentService comments) {
        this.comments = comments;
    }

    public record CommentInput(@NotBlank @Size(max = 2000) String content) {}
    public record ReplyInput(@NotBlank @Size(max = 2000) String content) {}

    @GetMapping
    public List<CommentService.PublicComment> list(@PathVariable String videoId) {
        return comments.list(videoId);
    }

    @PostMapping
    public ResponseEntity<?> create(@PathVariable String videoId, @Valid @RequestBody CommentInput input,
                                    Authentication authentication) {
        try {
            return comments.create(videoId, authentication.getName(), input.content())
                    .<ResponseEntity<?>>map(comment -> ResponseEntity.status(201).body(comment))
                    .orElseGet(() -> ResponseEntity.notFound().build());
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        }
    }

    @PostMapping("/{commentId}/replies")
    public ResponseEntity<?> reply(@PathVariable String videoId, @PathVariable Long commentId,
                                   @Valid @RequestBody ReplyInput input, Authentication authentication) {
        try {
            return comments.reply(videoId, commentId, authentication.getName(), input.content())
                    .<ResponseEntity<?>>map(comment -> ResponseEntity.status(201).body(comment))
                    .orElseGet(() -> ResponseEntity.notFound().build());
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        }
    }

    @GetMapping("/likes")
    public Map<Long, Long> likeCounts(@PathVariable String videoId) {
        return comments.likeCounts(videoId);
    }

    @GetMapping("/likes/mine")
    public Map<String, List<Long>> myLikes(@PathVariable String videoId, Authentication authentication) {
        return Map.of("commentIds", comments.myLikes(videoId, authentication.getName()));
    }

    @GetMapping("/{commentId}/likes")
    public ResponseEntity<?> likeCount(@PathVariable String videoId, @PathVariable Long commentId) {
        return comments.likeCount(videoId, commentId)
                .<ResponseEntity<?>>map(count -> ResponseEntity.ok(Map.of("likes", count)))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping("/{commentId}/likes")
    public ResponseEntity<?> toggleLike(@PathVariable String videoId, @PathVariable Long commentId,
                                        Authentication authentication) {
        return comments.toggleLike(videoId, commentId, authentication.getName())
                .<ResponseEntity<?>>map(state -> ResponseEntity.ok(Map.of("likes", state.likes(), "liked", state.liked())))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
