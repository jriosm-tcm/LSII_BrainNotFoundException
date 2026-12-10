package com.tecnocampus.LS2.protube_back.services;

import com.tecnocampus.LS2.protube_back.library.SavedVideo;
import com.tecnocampus.LS2.protube_back.library.SavedVideoRepository;
import com.tecnocampus.LS2.protube_back.videos.VideoMetadataRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;
import java.util.Optional;

@Service
public class LibraryService {
    private final SavedVideoRepository saved;
    private final VideoMetadataRepository videos;

    public LibraryService(SavedVideoRepository saved, VideoMetadataRepository videos) {
        this.saved = saved;
        this.videos = videos;
    }

    private static String validatedCollection(String collection) {
        if (!"liked".equals(collection) && !"watch-later".equals(collection)) {
            throw new IllegalArgumentException("Unknown video list");
        }
        return collection;
    }

    @Transactional(readOnly = true)
    public List<String> list(String collection, String email) {
        return saved.findByOwnerEmailAndCollectionOrderByIdDesc(
                email.toLowerCase(Locale.ROOT), validatedCollection(collection))
                .stream().map(SavedVideo::getVideoId).toList();
    }

    @Transactional
    public Optional<Boolean> toggle(String collection, String videoId, String email) {
        String name = validatedCollection(collection);
        // Serialize toggles for this video across requests/instances using the database.
        if (videos.findByIdForUpdate(videoId).isEmpty()) return Optional.empty();
        String owner = email.toLowerCase(Locale.ROOT);
        var existing = saved.findByOwnerEmailAndCollectionAndVideoId(owner, name, videoId);
        if (existing.isPresent()) {
            saved.delete(existing.get());
            return Optional.of(false);
        }
        saved.save(new SavedVideo(owner, name, videoId));
        return Optional.of(true);
    }
}
