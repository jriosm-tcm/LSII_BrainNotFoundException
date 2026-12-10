package com.tecnocampus.LS2.protube_back.videos;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;

public interface VideoMetadataRepository extends JpaRepository<VideoMetadata, String> {
    List<VideoMetadata> findByOwnerIgnoreCase(String owner);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select v from VideoMetadata v where v.id = :id")
    Optional<VideoMetadata> findByIdForUpdate(@Param("id") String id);
}
