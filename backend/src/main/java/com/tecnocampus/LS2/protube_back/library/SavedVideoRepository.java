package com.tecnocampus.LS2.protube_back.library;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface SavedVideoRepository extends JpaRepository<SavedVideo, Long> {
    List<SavedVideo> findByOwnerEmailAndCollectionOrderByIdDesc(String ownerEmail, String collection);
    Optional<SavedVideo> findByOwnerEmailAndCollectionAndVideoId(String ownerEmail, String collection, String videoId);
}
