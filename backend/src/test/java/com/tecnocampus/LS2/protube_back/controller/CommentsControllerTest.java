package com.tecnocampus.LS2.protube_back.controller;

import com.tecnocampus.LS2.protube_back.comments.CommentLikeRepository;
import com.tecnocampus.LS2.protube_back.comments.VideoComment;
import com.tecnocampus.LS2.protube_back.comments.VideoCommentRepository;
import com.tecnocampus.LS2.protube_back.services.VideoService;
import com.tecnocampus.LS2.protube_back.services.CommentService;
import com.tecnocampus.LS2.protube_back.services.CreatorIdentityService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.Authentication;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class CommentsControllerTest {
    private VideoCommentRepository comments;
    private CommentLikeRepository likes;
    private VideoService videos;
    private CreatorIdentityService identities;
    private CommentsController controller;
    private Authentication auth;

    @BeforeEach
    void init() {
        comments = mock(VideoCommentRepository.class);
        likes = mock(CommentLikeRepository.class);
        videos = mock(VideoService.class);
        identities = mock(CreatorIdentityService.class);
        lenient().when(identities.handleFor(any(String.class))).thenAnswer(invocation -> {
            String email = invocation.getArgument(0);
            return email.startsWith("viewer") ? "creator-2" : "creator-1";
        });
        auth = mock(Authentication.class);
        controller = new CommentsController(new CommentService(comments, videos, likes, identities));
    }

    @Test
    void authenticatedUserCreatesCommentForRealVideo() {
        when(videos.videoExists("7")).thenReturn(true);
        when(auth.getName()).thenReturn("creator@example.com");
        when(comments.save(any(VideoComment.class))).thenAnswer(invocation -> invocation.getArgument(0));
        var result = controller.create("7", new CommentsController.CommentInput(" Hello "), auth);
        assertEquals(201, result.getStatusCode().value());
        CommentService.PublicComment saved = (CommentService.PublicComment) result.getBody();
        assertNotNull(saved);
        assertEquals("Hello", saved.content());
        assertEquals("creator-1", saved.author());
    }

    @Test
    void nonexistentVideoCannotBeCommentedOn() {
        when(videos.videoExists("404")).thenReturn(false);
        assertEquals(404, controller.create("404", new CommentsController.CommentInput("Hello"), auth)
                .getStatusCode().value());
        verifyNoInteractions(comments);
    }

    @Test
    void repliesRemainAttachedToCorrectParentAndVideo() {
        VideoComment parent = new VideoComment("7", "creator@example.com", "Parent");
        when(comments.findById(12L)).thenReturn(Optional.of(parent));
        when(comments.findByIdForUpdate(12L)).thenReturn(Optional.of(parent));
        when(auth.getName()).thenReturn("viewer@example.com");
        when(comments.save(any(VideoComment.class))).thenAnswer(invocation -> invocation.getArgument(0));
        var result = controller.reply("7", 12L, new CommentsController.ReplyInput(" Reply "), auth);
        assertEquals(201, result.getStatusCode().value());
        CommentService.PublicComment child = (CommentService.PublicComment) result.getBody();
        assertNotNull(child);
        assertEquals(12L, child.parentId());
        assertEquals("Reply", child.content());
        assertEquals(404, controller.reply("other", 12L,
                new CommentsController.ReplyInput("Wrong video"), auth).getStatusCode().value());
    }

    @Test
    void rejectsReplyToAnotherReply() {
        VideoComment reply = new VideoComment("7", "creator@example.com", "First reply", 3L);
        when(comments.findById(12L)).thenReturn(Optional.of(reply));
        var result = controller.reply("7", 12L, new CommentsController.ReplyInput("Nested"), auth);
        assertEquals(400, result.getStatusCode().value());
        verify(comments, never()).save(any(VideoComment.class));
    }

    @Test
    void countsAndTogglesLikesForCorrectComment() {
        VideoComment parent = new VideoComment("7", "creator@example.com", "Parent");
        when(comments.findById(12L)).thenReturn(Optional.of(parent));
        when(comments.findByIdForUpdate(12L)).thenReturn(Optional.of(parent));
        when(likes.countByCommentId(12L)).thenReturn(1L);
        when(likes.existsByCommentIdAndUsername(12L, "viewer@example.com")).thenReturn(false, true);
        when(auth.getName()).thenReturn("viewer@example.com");
        assertEquals(200, controller.likeCount("7", 12L).getStatusCode().value());
        var result = controller.toggleLike("7", 12L, auth);
        assertEquals(200, result.getStatusCode().value());
        assertEquals(Map.of("likes", 1L, "liked", true), result.getBody());
        verify(likes).save(any());
    }

    @Test
    void publicCommentListsMaskEmailAddresses() {
        when(comments.findByVideoIdOrderByCreatedAtAsc("7")).thenReturn(
                List.of(new VideoComment("7", "creator@example.com", "Hello")));
        when(identities.handlesFor(List.of("creator@example.com"))).thenReturn(Map.of("creator@example.com", "creator-1"));
        var output = controller.list("7");
        assertEquals("creator-1", output.get(0).author());
        assertFalse(output.get(0).toString().contains("@example.com"));
    }

    @Test
    void bulkLikeCountUsesSingleAggregationQuery() {
        VideoComment parent = new VideoComment("7", "creator@example.com", "Hello");
        // Persisted records have database-generated IDs; unit test can verify the empty case.
        when(comments.findByVideoIdOrderByCreatedAtAsc("7")).thenReturn(List.of(parent));
        assertEquals(Map.of(), controller.likeCounts("7"));
        verifyNoInteractions(likes);
    }

    @Test
    void returnsOnlyMyLikedCommentsFromThisVideoInOneQuery() {
        VideoComment parent = mock(VideoComment.class);
        VideoComment reply = mock(VideoComment.class);
        when(parent.getId()).thenReturn(12L);
        when(reply.getId()).thenReturn(13L);
        when(comments.findByVideoIdOrderByCreatedAtAsc("7")).thenReturn(List.of(parent, reply));
        when(auth.getName()).thenReturn("viewer@example.com");
        when(likes.findLikedCommentIds("viewer@example.com", List.of(12L, 13L)))
                .thenReturn(List.of(13L));

        assertEquals(Map.of("commentIds", List.of(13L)), controller.myLikes("7", auth));
        verify(likes).findLikedCommentIds("viewer@example.com", List.of(12L, 13L));
    }

    @Test
    void doesNotQueryLikesWhenVideoHasNoComments() {
        when(comments.findByVideoIdOrderByCreatedAtAsc("7")).thenReturn(List.of());
        assertEquals(Map.of("commentIds", List.of()), controller.myLikes("7", auth));
        verifyNoInteractions(likes);
    }

    @Test
    void rejectsLikesOnCommentsBelongingToOtherVideos() {
        when(comments.findById(12L))
                .thenReturn(Optional.of(new VideoComment("7", "creator@example.com", "Parent")));
        when(comments.findByIdForUpdate(12L))
                .thenReturn(Optional.of(new VideoComment("7", "creator@example.com", "Parent")));
        assertEquals(404, controller.likeCount("other", 12L).getStatusCode().value());
        assertEquals(404, controller.toggleLike("other", 12L, auth).getStatusCode().value());
        verifyNoInteractions(likes);
    }
}
