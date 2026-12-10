package com.tecnocampus.LS2.protube_back.services;

import com.tecnocampus.LS2.protube_back.comments.CommentLikeRepository;
import com.tecnocampus.LS2.protube_back.comments.VideoComment;
import com.tecnocampus.LS2.protube_back.comments.VideoCommentRepository;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class CommentServiceTest {
    private final VideoCommentRepository comments = mock(VideoCommentRepository.class);
    private final VideoService videos = mock(VideoService.class);
    private final CommentLikeRepository likes = mock(CommentLikeRepository.class);
    private final CreatorIdentityService identities = mock(CreatorIdentityService.class);
    private final CommentService service = new CommentService(comments, videos, likes, identities);

    @Test
    void bulkCountsIncludeCommentsWithZeroLikes() {
        var first = mock(VideoComment.class);
        var second = mock(VideoComment.class);
        when(first.getId()).thenReturn(1L);
        when(second.getId()).thenReturn(2L);
        when(comments.findByVideoIdOrderByCreatedAtAsc("7")).thenReturn(List.of(first, second));
        when(likes.countAllByCommentIds(List.of(1L, 2L))).thenReturn(List.<Object[]>of(new Object[]{1L, 4L}));
        assertEquals(Map.of(1L, 4L, 2L, 0L), service.likeCounts("7"));
        verify(likes).countAllByCommentIds(List.of(1L, 2L));
        verifyNoMoreInteractions(likes);
    }

    @Test
    void unlikeLocksCommentBeforeDeletingOnlyCurrentUsersLike() {
        when(comments.findByIdForUpdate(1L)).thenReturn(Optional.of(new VideoComment("7", "owner", "Hello")));
        when(likes.existsByCommentIdAndUsername(1L, "viewer")).thenReturn(true, false);
        when(likes.countByCommentId(1L)).thenReturn(2L);
        assertEquals(new CommentService.LikeState(2L, false), service.toggleLike("7", 1L, "viewer").orElseThrow());
        var order = inOrder(comments, likes);
        order.verify(comments).findByIdForUpdate(1L);
        order.verify(likes).existsByCommentIdAndUsername(1L, "viewer");
        order.verify(likes).deleteByCommentIdAndUsername(1L, "viewer");
        order.verify(likes).countByCommentId(1L);
    }

    @Test
    void rejectsBlankNullAndOversizedContentBeforePersistence() {
        when(videos.videoExists("7")).thenReturn(true);
        assertThrows(IllegalArgumentException.class, () -> service.create("7", "owner", "   "));
        assertThrows(IllegalArgumentException.class, () -> service.create("7", "owner", null));
        assertThrows(IllegalArgumentException.class, () -> service.create("7", "owner", "a".repeat(2001)));
        verifyNoInteractions(comments);
    }

    @Test
    void unknownAuthorIsNeverExposedInPublicList() {
        when(comments.findByVideoIdOrderByCreatedAtAsc("7"))
                .thenReturn(List.of(new VideoComment("7", "private@example.com", "Hello")));
        when(identities.handlesFor(List.of("private@example.com"))).thenReturn(Map.of());
        assertEquals("Legacy creator", service.list("7").getFirst().author());
    }
}
