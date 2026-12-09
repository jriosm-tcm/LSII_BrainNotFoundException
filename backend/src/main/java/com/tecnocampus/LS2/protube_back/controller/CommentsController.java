package com.tecnocampus.LS2.protube_back.controller;

import com.tecnocampus.LS2.protube_back.comments.VideoComment;
import com.tecnocampus.LS2.protube_back.comments.VideoCommentRepository;
import com.tecnocampus.LS2.protube_back.comments.CommentLike;
import com.tecnocampus.LS2.protube_back.comments.CommentLikeRepository;
import org.springframework.transaction.annotation.Transactional;
import com.tecnocampus.LS2.protube_back.services.VideoService;
import com.tecnocampus.LS2.protube_back.services.CreatorIdentityService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping("/api/videos/{videoId}/comments")
public class CommentsController {
    private final VideoCommentRepository comments;
    private final VideoService videos;
    private final CommentLikeRepository likes;
    private final CreatorIdentityService identities;
    public CommentsController(VideoCommentRepository comments, VideoService videos,
                              CommentLikeRepository likes, CreatorIdentityService identities) {
        this.comments = comments; this.videos = videos; this.likes = likes;
        this.identities = identities;
    }

    public record PublicComment(Long id, String author, String content,
                                java.time.Instant createdAt, Long parentId) {}

    private PublicComment published(VideoComment comment) {
        return new PublicComment(comment.getId(), identities.handleFor(comment.getAuthor()),
                comment.getContent(), comment.getCreatedAt(), comment.getParentId());
    }
    public record CommentInput(@NotBlank @Size(max = 2000) String content) {}
    public record ReplyInput(@NotBlank @Size(max=2000) String content) {}
    @PostMapping("/{commentId}/replies")
    public ResponseEntity<?> reply(@PathVariable String videoId, @PathVariable Long commentId,
                                   @Valid @RequestBody ReplyInput input, Authentication authentication) {
        var parent = comments.findById(commentId);
        if (parent.isEmpty() || !parent.get().getVideoId().equals(videoId))
            return ResponseEntity.notFound().build();
        // Keep discussions to one reply level to avoid unbounded nesting.
        if (parent.get().getParentId() != null)
            return ResponseEntity.badRequest().body(Map.of("error", "Replies cannot have nested replies"));
        return ResponseEntity.status(201).body(published(comments.save(new VideoComment(videoId,
                authentication.getName(), input.content().trim(), commentId))));
    }

    @GetMapping("/likes")
    public Map<Long, Long> likeCounts(@PathVariable String videoId) {
        List<Long> ids = comments.findByVideoIdOrderByCreatedAtAsc(videoId).stream()
                .map(VideoComment::getId).filter(java.util.Objects::nonNull).toList();
        if (ids.isEmpty()) return Map.of();
        Map<Long, Long> result = new HashMap<>();
        for (Long id : ids) result.put(id, 0L);
        for (Object[] row : likes.countAllByCommentIds(ids))
            result.put(((Number) row[0]).longValue(), ((Number) row[1]).longValue());
        return result;
    }

    @GetMapping("/likes/mine")
    public Map<String, List<Long>> myLikes(@PathVariable String videoId, Authentication authentication) {
        List<Long> commentIds = comments.findByVideoIdOrderByCreatedAtAsc(videoId).stream()
                .map(VideoComment::getId).filter(java.util.Objects::nonNull).toList();
        if (commentIds.isEmpty()) return Map.of("commentIds", List.of());
        return Map.of("commentIds", likes.findLikedCommentIds(authentication.getName(), commentIds));
    }

    @GetMapping("/{commentId}/likes")
    public ResponseEntity<?> likeCount(@PathVariable String videoId,@PathVariable Long commentId) {
        var comment=comments.findById(commentId);
        if(comment.isEmpty() || !comment.get().getVideoId().equals(videoId))
            return ResponseEntity.notFound().build();
        return ResponseEntity.ok(Map.of("likes",likes.countByCommentId(commentId)));
    }

    @PostMapping("/{commentId}/likes")
    @Transactional
    public ResponseEntity<?> toggleLike(@PathVariable String videoId,@PathVariable Long commentId,Authentication authentication) {
        var comment=comments.findByIdForUpdate(commentId);
        if(comment.isEmpty() || !comment.get().getVideoId().equals(videoId))
            return ResponseEntity.notFound().build();
        String user=authentication.getName();
        if(likes.existsByCommentIdAndUsername(commentId,user))
            likes.deleteByCommentIdAndUsername(commentId,user);
        else likes.save(new CommentLike(commentId,user));
        return ResponseEntity.ok(Map.of("likes",likes.countByCommentId(commentId),
                "liked",likes.existsByCommentIdAndUsername(commentId,user)));
    }

    @GetMapping
    public List<PublicComment> list(@PathVariable String videoId) {
        var records = comments.findByVideoIdOrderByCreatedAtAsc(videoId);
        var handles = identities.handlesFor(records.stream().map(VideoComment::getAuthor).toList());
        return records.stream().map(comment -> new PublicComment(comment.getId(),
                handles.getOrDefault(comment.getAuthor(), "Legacy creator"), comment.getContent(),
                comment.getCreatedAt(), comment.getParentId())).toList();
    }
    @PostMapping
    public ResponseEntity<?> create(@PathVariable String videoId, @Valid @RequestBody CommentInput input,
                                    Authentication authentication) {
        if (!videos.videoExists(videoId))
            return ResponseEntity.notFound().build();
        return ResponseEntity.status(201).body(published(comments.save(new VideoComment(videoId,
                authentication.getName(), input.content().trim()))));
    }
}
