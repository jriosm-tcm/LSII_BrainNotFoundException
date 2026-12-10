package com.tecnocampus.LS2.protube_back.services;

import com.tecnocampus.LS2.protube_back.comments.CommentLike;
import com.tecnocampus.LS2.protube_back.comments.CommentLikeRepository;
import com.tecnocampus.LS2.protube_back.comments.VideoComment;
import com.tecnocampus.LS2.protube_back.comments.VideoCommentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

@Service
public class CommentService {
    private final VideoCommentRepository comments;
    private final VideoService videos;
    private final CommentLikeRepository likes;
    private final CreatorIdentityService identities;

    public CommentService(VideoCommentRepository comments, VideoService videos,
                          CommentLikeRepository likes, CreatorIdentityService identities) {
        this.comments = comments;
        this.videos = videos;
        this.likes = likes;
        this.identities = identities;
    }

    public record PublicComment(Long id, String author, String content, Instant createdAt, Long parentId) {}
    public record LikeState(long likes, boolean liked) {}

    private PublicComment published(VideoComment comment, String handle) {
        return new PublicComment(comment.getId(), handle, comment.getContent(),
                comment.getCreatedAt(), comment.getParentId());
    }

    private PublicComment published(VideoComment comment) {
        return published(comment, identities.handleFor(comment.getAuthor()));
    }

    private static String validatedContent(String content) {
        if (content == null || content.isBlank() || content.length() > 2000) {
            throw new IllegalArgumentException("Comment must contain 1 to 2000 characters");
        }
        return content.trim();
    }

    @Transactional(readOnly = true)
    public List<PublicComment> list(String videoId) {
        var records = comments.findByVideoIdOrderByCreatedAtAsc(videoId);
        var handles = identities.handlesFor(records.stream().map(VideoComment::getAuthor).toList());
        return records.stream().map(comment ->
                published(comment, handles.getOrDefault(comment.getAuthor(), "Legacy creator"))).toList();
    }

    @Transactional
    public Optional<PublicComment> create(String videoId, String author, String content) {
        if (!videos.videoExists(videoId)) return Optional.empty();
        return Optional.of(published(comments.save(new VideoComment(videoId, author, validatedContent(content)))));
    }

    @Transactional
    public Optional<PublicComment> reply(String videoId, Long commentId, String author, String content) {
        var parent = comments.findById(commentId).filter(comment -> videoId.equals(comment.getVideoId()));
        if (parent.isEmpty()) return Optional.empty();
        if (parent.get().getParentId() != null) {
            throw new IllegalArgumentException("Replies cannot have nested replies");
        }
        return Optional.of(published(comments.save(
                new VideoComment(videoId, author, validatedContent(content), commentId))));
    }

    private List<Long> commentIds(String videoId) {
        return comments.findByVideoIdOrderByCreatedAtAsc(videoId).stream()
                .map(VideoComment::getId).filter(Objects::nonNull).toList();
    }

    @Transactional(readOnly = true)
    public Map<Long, Long> likeCounts(String videoId) {
        List<Long> ids = commentIds(videoId);
        if (ids.isEmpty()) return Map.of();
        Map<Long, Long> result = new HashMap<>();
        for (Long id : ids) result.put(id, 0L);
        for (Object[] row : likes.countAllByCommentIds(ids)) {
            result.put(((Number) row[0]).longValue(), ((Number) row[1]).longValue());
        }
        return result;
    }

    @Transactional(readOnly = true)
    public List<Long> myLikes(String videoId, String author) {
        List<Long> ids = commentIds(videoId);
        return ids.isEmpty() ? List.of() : likes.findLikedCommentIds(author, ids);
    }

    @Transactional(readOnly = true)
    public Optional<Long> likeCount(String videoId, Long commentId) {
        return comments.findById(commentId).filter(comment -> videoId.equals(comment.getVideoId()))
                .map(comment -> likes.countByCommentId(commentId));
    }

    @Transactional
    public Optional<LikeState> toggleLike(String videoId, Long commentId, String author) {
        var comment = comments.findByIdForUpdate(commentId).filter(item -> videoId.equals(item.getVideoId()));
        if (comment.isEmpty()) return Optional.empty();
        if (likes.existsByCommentIdAndUsername(commentId, author)) {
            likes.deleteByCommentIdAndUsername(commentId, author);
        } else {
            likes.save(new CommentLike(commentId, author));
        }
        return Optional.of(new LikeState(likes.countByCommentId(commentId),
                likes.existsByCommentIdAndUsername(commentId, author)));
    }
}
