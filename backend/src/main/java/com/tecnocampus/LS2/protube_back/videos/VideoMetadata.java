package com.tecnocampus.LS2.protube_back.videos;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "video_metadata")
public class VideoMetadata {
    @Id
    @Column(length = 40)
    private String id;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, length = 320)
    private String owner;

    @Column(nullable = false, length = 5000)
    private String description = "";

    @Column(nullable = false, length = 50)
    private String category = "Other";

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "video_metadata_tags", joinColumns = @JoinColumn(name = "video_id"))
    @OrderColumn(name = "tag_position")
    @Column(name = "tag", nullable = false, length = 30)
    private List<String> tags = new ArrayList<>();

    protected VideoMetadata() {}

    public VideoMetadata(String id, String title, String owner, String description, String category, List<String> tags) {
        this.id = id;
        this.title = title;
        this.owner = owner;
        update(title, description, category, tags);
    }

    public void update(String title, String description, String category, List<String> tags) {
        this.title = title;
        this.description = description;
        this.category = category;
        this.tags.clear();
        this.tags.addAll(tags);
    }

    public String getId() { return id; }
    public String getTitle() { return title; }
    public String getOwner() { return owner; }
    public String getDescription() { return description; }
    public String getCategory() { return category; }
    public List<String> getTags() { return List.copyOf(tags); }
}
