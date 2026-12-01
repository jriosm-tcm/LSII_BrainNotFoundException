package com.tecnocampus.LS2.protube_back.stats;

import org.springframework.data.jpa.repository.JpaRepository;
import java.time.Instant;
import java.util.List;

public interface VideoViewRepository extends JpaRepository<VideoView, Long> {
    long countByVideoId(String videoId);

    List<VideoView> findByVideoIdAndCreatedAtGreaterThanEqual(String videoId, Instant start);
}
