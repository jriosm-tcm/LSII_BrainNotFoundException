package com.tecnocampus.LS2.protube_back.engagement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;
public interface VideoRatingRepository extends JpaRepository<VideoRating,Long> {
    Optional<VideoRating> findByAccountIdAndVideoId(Long accountId,String videoId);
    long countByVideoId(String videoId);
    @Query("select avg(r.stars) from VideoRating r where r.videoId=:videoId")
    Double average(@Param("videoId") String videoId);
}
