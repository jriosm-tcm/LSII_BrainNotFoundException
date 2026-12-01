package com.tecnocampus.LS2.protube_back.stats;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "video_views")
public class VideoView {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String videoId;

    // Nullable to retain compatibility with view records created before this field existed.
    @Column
    private Instant createdAt;

    protected VideoView() {}

    public VideoView(String videoId) {
        this.videoId = videoId;
        this.createdAt = Instant.now();
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
