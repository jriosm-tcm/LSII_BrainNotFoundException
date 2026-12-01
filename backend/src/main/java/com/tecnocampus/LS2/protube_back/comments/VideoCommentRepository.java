package com.tecnocampus.LS2.protube_back.comments;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import jakarta.persistence.LockModeType;
import java.util.Optional;
import java.util.List;

public interface VideoCommentRepository extends JpaRepository<VideoComment, Long> {
    List<VideoComment> findByVideoIdOrderByCreatedAtAsc(String videoId);
    long countByVideoId(String videoId);
    // Serialize concurrent toggles of likes for a single comment.
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from VideoComment c where c.id = :id")
    Optional<VideoComment> findByIdForUpdate(@Param("id") Long id);
}
