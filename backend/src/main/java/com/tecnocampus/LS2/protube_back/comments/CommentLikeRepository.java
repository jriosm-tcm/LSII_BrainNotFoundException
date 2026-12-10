package com.tecnocampus.LS2.protube_back.comments;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Collection;
import java.util.List;

public interface CommentLikeRepository extends JpaRepository<CommentLike, Long> {
    boolean existsByCommentIdAndUsername(Long commentId, String username);
    long countByCommentId(Long commentId);
    void deleteByCommentIdAndUsername(Long commentId, String username);

    @Query("select l.commentId, count(l) from CommentLike l where l.commentId in :ids group by l.commentId")
    List<Object[]> countAllByCommentIds(@Param("ids") Collection<Long> ids);

    // One query for the signed-in user's liked comments, limited to this video's comment IDs.
    @Query("select l.commentId from CommentLike l where l.username = :username and l.commentId in :ids")
    List<Long> findLikedCommentIds(@Param("username") String username, @Param("ids") Collection<Long> ids);
}
