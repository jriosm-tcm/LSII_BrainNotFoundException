package com.tecnocampus.LS2.protube_back.engagement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;
public interface PlaybackProgressRepository extends JpaRepository<PlaybackProgress,Long> {
    Optional<PlaybackProgress> findByAccountIdAndVideoId(Long accountId,String videoId);
    List<PlaybackProgress> findTop100ByAccountIdOrderByUpdatedAtDesc(Long accountId);
}
