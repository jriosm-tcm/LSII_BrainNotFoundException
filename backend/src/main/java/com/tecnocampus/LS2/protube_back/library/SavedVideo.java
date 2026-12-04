package com.tecnocampus.LS2.protube_back.library;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "saved_videos", uniqueConstraints = @UniqueConstraint(
        name = "uk_saved_video_owner_collection_video", columnNames = {"owner_email", "collection", "video_id"}))
public class SavedVideo {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "owner_email", nullable = false, length = 320)
    private String ownerEmail;
    @Column(name = "collection", nullable = false, length = 30)
    private String collection;
    @Column(name = "video_id", nullable = false, length = 100)
    private String videoId;
    @Column(nullable = false)
    private Instant createdAt = Instant.now();

    protected SavedVideo() {}
    public SavedVideo(String ownerEmail, String collection, String videoId) {
        this.ownerEmail = ownerEmail.toLowerCase(java.util.Locale.ROOT);
        this.collection = collection;
        this.videoId = videoId;
    }
    public Long getId() { return id; }
    public String getVideoId() { return videoId; }
}
