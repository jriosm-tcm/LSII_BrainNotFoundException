package com.tecnocampus.LS2.protube_back.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.tecnocampus.LS2.protube_back.videos.VideoMetadata;
import com.tecnocampus.LS2.protube_back.videos.VideoMetadataRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.FileNotFoundException;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

@Service
public class VideoService {
    private static final Logger LOG = LoggerFactory.getLogger(VideoService.class);
    private static final int MAX_TAGS = 10;
    private static final int MAX_TAG_LENGTH = 30;
    private static final int MAX_CATEGORY_LENGTH = 50;

    private final Path store;
    private final ObjectMapper mapper;
    private final VideoMetadataRepository videos;

    public VideoService(@Value("${pro_tube.store.dir}") String storeDir,
                        ObjectMapper mapper,
                        VideoMetadataRepository videos) {
        this.store = Path.of(storeDir);
        this.mapper = mapper;
        this.videos = videos;
    }

    /**
     * Imports videoGrabber and previously uploaded JSON metadata once.
     * PostgreSQL always wins for an existing ID, so a restart never overwrites later edits.
     * Keeps all legacy JSON files untouched as a backup.
     */
    @EventListener(ApplicationReadyEvent.class)
    public void importLegacyMetadata() {
        if (!Files.isDirectory(store)) {
            LOG.info("No legacy video folder found at {}; skipping import", store);
            return;
        }
        int imported = 0;
        try (var files = Files.list(store)) {
            for (Path json : files.filter(p -> p.getFileName().toString().matches("[0-9]+\\.json")).toList()) {
                String id = json.getFileName().toString().replace(".json", "");
                if (!Files.isRegularFile(store.resolve(id + ".mp4")) || videos.existsById(id)) continue;
                try {
                    JsonNode info = mapper.readTree(json.toFile());
                    String title = info.path("title").asText("Untitled video");
                    String owner = info.path("user").asText("Unknown");
                    String description = info.path("meta").path("description").asText("");
                    List<String> tags = readTags(info);
                    String category = readCategory(info);
                    if (title.isBlank()) title = "Untitled video";
                    if (title.length() > 200) title = title.substring(0, 200);
                    if (owner.isBlank()) owner = "Unknown";
                    if (owner.length() > 320) owner = owner.substring(0, 320);
                    if (description.length() > 5000) description = description.substring(0, 5000);
                    if (category.length() > MAX_CATEGORY_LENGTH) category = category.substring(0, MAX_CATEGORY_LENGTH);
                    tags = normalizeLegacyTags(tags);
                    videos.saveAndFlush(new VideoMetadata(id, title, owner, description, category, tags));
                    imported++;
                } catch (Exception ex) {
                    LOG.warn("Could not import legacy video metadata {}: {}", id, ex.getMessage());
                }
            }
        } catch (IOException ex) {
            throw new IllegalStateException("Cannot inspect legacy video directory " + store, ex);
        }
        LOG.info("Imported {} legacy video metadata records into the database", imported);
    }

    private List<String> normalizeLegacyTags(List<String> tags) {
        List<String> normalized = new ArrayList<>();
        for (String tag : tags) {
            if (tag != null && !tag.isBlank()) {
                String clean = tag.trim();
                if (clean.length() > MAX_TAG_LENGTH) clean = clean.substring(0, MAX_TAG_LENGTH);
                boolean duplicate = false;
                for (String existing : normalized) {
                    if (existing.equalsIgnoreCase(clean)) { duplicate = true; break; }
                }
                if (!duplicate) normalized.add(clean);
                if (normalized.size() == MAX_TAGS) break;
            }
        }
        return normalized;
    }

    private List<String> readTags(JsonNode info) {
        JsonNode tags = info.path("meta").path("tags");
        if (!tags.isArray()) tags = info.path("tags");
        if (!tags.isArray()) return List.of();
        List<String> result = new ArrayList<>();
        tags.forEach(node -> { if (node.isTextual()) result.add(node.asText()); });
        return result;
    }

    private String readCategory(JsonNode info) {
        JsonNode category = info.path("meta").path("category");
        if (category.isTextual() && !category.asText().isBlank()) return category.asText().trim();
        category = info.path("category");
        if (category.isTextual() && !category.asText().isBlank()) return category.asText().trim();
        // videoGrabber stores yt-dlp categories as an array under meta.categories.
        // Our application supports one category, so keep the first non-empty textual entry.
        JsonNode categories = info.path("meta").path("categories");
        if (!categories.isArray()) categories = info.path("categories");
        if (categories.isArray()) {
            for (JsonNode entry : categories) {
                if (entry.isTextual() && !entry.asText().isBlank()) return entry.asText().trim();
            }
        }
        return "Other";
    }

    private List<String> normalizeTags(List<String> tags) {
        if (tags == null) return List.of();
        if (tags.size() > MAX_TAGS) throw new IllegalArgumentException("Maximum 10 tags");
        List<String> result = new ArrayList<>();
        for (String tag : tags) {
            if (tag == null || tag.isBlank()) throw new IllegalArgumentException("Tags must not be blank");
            String clean = tag.trim();
            if (clean.length() > MAX_TAG_LENGTH)
                throw new IllegalArgumentException("Each tag must be 30 characters or less");
            if (result.stream().noneMatch(value -> value.equalsIgnoreCase(clean))) result.add(clean);
        }
        return result;
    }

    private String normalizeCategory(String category) {
        if (category == null || category.isBlank()) return "Other";
        String clean = category.trim();
        if (clean.length() > MAX_CATEGORY_LENGTH)
            throw new IllegalArgumentException("Category must be 50 characters or less");
        return clean;
    }

    private VideoMetadata existingVideo(String id) throws FileNotFoundException {
        if (id == null || !id.matches("[0-9]+")) throw new IllegalArgumentException("Invalid video ID");
        VideoMetadata metadata = videos.findById(id).orElseThrow(() -> new FileNotFoundException("Video not found"));
        if (!Files.isRegularFile(store.resolve(id + ".mp4"))) throw new FileNotFoundException("Video file not found");
        return metadata;
    }

    private VideoMetadata ownedVideo(String id, String owner) throws FileNotFoundException {
        VideoMetadata metadata = existingVideo(id);
        if (!owner.equalsIgnoreCase(metadata.getOwner()))
            throw new AccessDeniedException("Only the owner can edit this video");
        return metadata;
    }

    /** Checks metadata and corresponding MP4 without loading the complete catalog. */
    public boolean videoExists(String id) {
        return id != null && id.matches("[0-9]+")
                && videos.existsById(id)
                && Files.isRegularFile(store.resolve(id + ".mp4"));
    }

    public void verifyOwner(String id, String owner) throws IOException {
        ownedVideo(id, owner);
    }

    public Map<String, Object> uploadVideo(MultipartFile file, String title, String description, String owner) throws IOException {
        return uploadVideo(file, title, description, owner, List.of(), "Other");
    }

    public Map<String, Object> uploadVideo(MultipartFile file, String title, String description,
                                           String owner, List<String> tags, String category) throws IOException {
        List<String> cleanTags = normalizeTags(tags);
        String cleanCategory = normalizeCategory(category);
        if (file == null || file.isEmpty() || file.getSize() > 100L * 1024 * 1024)
            throw new IllegalArgumentException("Choose an MP4 file smaller than 100 MB");
        if (title == null || title.isBlank() || title.length() > 200)
            throw new IllegalArgumentException("Title is required (maximum 200 characters)");
        if (description != null && description.length() > 5000)
            throw new IllegalArgumentException("Description is too long");
        if (owner == null || owner.isBlank() || owner.length() > 320)
            throw new IllegalArgumentException("Invalid owner");
        try (InputStream stream = file.getInputStream()) {
            byte[] header = stream.readNBytes(12);
            if (header.length < 12 || header[4] != 'f' || header[5] != 't'
                    || header[6] != 'y' || header[7] != 'p')
                throw new IllegalArgumentException("Only MP4 video files are supported");
        }

        Files.createDirectories(store);
        String id;
        Path videoPath;
        do {
            id = Long.toUnsignedString(UUID.randomUUID().getMostSignificantBits());
            videoPath = store.resolve(id + ".mp4");
        } while (Files.exists(videoPath) || Files.exists(store.resolve(id + ".json")) || videos.existsById(id));

        Path temp = Files.createTempFile(store, "upload-", ".tmp");
        try {
            file.transferTo(temp);
            Files.move(temp, videoPath, StandardCopyOption.REPLACE_EXISTING);
            try {
                videos.saveAndFlush(new VideoMetadata(id, title.trim(), owner,
                        description == null ? "" : description.trim(), cleanCategory, cleanTags));
            } catch (RuntimeException ex) {
                Files.deleteIfExists(videoPath);
                throw ex;
            }
            return Map.of("id", id, "title", title.trim());
        } finally {
            Files.deleteIfExists(temp);
        }
    }

    public Map<String, Object> updateMetadata(String id, String owner, String title, String description) throws IOException {
        return updateMetadata(id, owner, title, description, null, null);
    }

    public Map<String, Object> updateMetadata(String id, String owner, String title, String description,
                                              List<String> tags, String category) throws IOException {
        if (title == null || title.isBlank() || title.length() > 200)
            throw new IllegalArgumentException("Title is required (maximum 200 characters)");
        if (description != null && description.length() > 5000)
            throw new IllegalArgumentException("Description is too long");
        VideoMetadata metadata = ownedVideo(id, owner);
        List<String> cleanTags = tags == null ? metadata.getTags() : normalizeTags(tags);
        String cleanCategory = category == null ? metadata.getCategory() : normalizeCategory(category);
        String cleanDescription = description == null ? "" : description.trim();
        metadata.update(title.trim(), cleanDescription, cleanCategory, cleanTags);
        videos.saveAndFlush(metadata);
        return Map.of("id", id, "title", title.trim(), "description", cleanDescription,
                "tags", cleanTags, "category", cleanCategory);
    }

    public Map<String, String> replaceThumbnail(String id, String owner, MultipartFile file) throws IOException {
        verifyOwner(id, owner);
        if (file == null || file.isEmpty() || file.getSize() > 2L * 1024 * 1024)
            throw new IllegalArgumentException("Choose a WebP thumbnail smaller than 2 MB");
        try (InputStream input = file.getInputStream()) {
            byte[] header = input.readNBytes(12);
            if (header.length < 12 || header[0] != 'R' || header[1] != 'I'
                    || header[2] != 'F' || header[3] != 'F' || header[8] != 'W'
                    || header[9] != 'E' || header[10] != 'B' || header[11] != 'P')
                throw new IllegalArgumentException("Only WebP thumbnails are supported");
        }
        Path temp = Files.createTempFile(store, "thumbnail-", ".tmp");
        try {
            file.transferTo(temp);
            Files.move(temp, store.resolve(id + ".webp"), StandardCopyOption.REPLACE_EXISTING);
        } finally {
            Files.deleteIfExists(temp);
        }
        return Map.of("thumbnailUrl", "/media/" + id + ".webp");
    }

    public List<Map<String, Object>> getVideosByOwner(String email) {
        return catalogEntries(videos.findByOwnerIgnoreCase(email));
    }

    public List<Map<String, Object>> searchVideos(String query) {
        String term = query == null ? "" : query.trim().toLowerCase(Locale.ROOT);
        if (term.isEmpty()) return getVideos();
        return getVideos().stream()
                .map(video -> Map.entry(video, relevance(video, term)))
                .filter(entry -> entry.getValue() > 0)
                .sorted(Comparator.<Map.Entry<Map<String, Object>, Integer>>comparingInt(Map.Entry::getValue)
                        .reversed().thenComparing(entry -> String.valueOf(entry.getKey().get("title"))))
                .map(Map.Entry::getKey).toList();
    }

    private int relevance(Map<String, Object> video, String term) {
        String title = String.valueOf(video.get("title")).toLowerCase(Locale.ROOT);
        String description = String.valueOf(video.get("description")).toLowerCase(Locale.ROOT);
        String category = String.valueOf(video.get("category")).toLowerCase(Locale.ROOT);
        String tags = String.valueOf(video.get("tags")).toLowerCase(Locale.ROOT);
        if (title.equals(term)) return 4;
        if (title.startsWith(term)) return 3;
        if (title.contains(term)) return 2;
        return description.contains(term) || category.contains(term) || tags.contains(term) ? 1 : 0;
    }

    public List<Map<String, Object>> getVideos() {
        return catalogEntries(videos.findAll());
    }

    private List<Map<String, Object>> catalogEntries(List<VideoMetadata> records) {
        List<Map<String, Object>> result = new ArrayList<>();
        for (VideoMetadata metadata : records) {
            String id = metadata.getId();
            if (!Files.isRegularFile(store.resolve(id + ".mp4"))) {
                LOG.warn("Video {} has metadata but no MP4; excluding from catalog", id);
                continue;
            }
            result.add(Map.of(
                    "id", id,
                    "title", metadata.getTitle(),
                    "description", metadata.getDescription(),
                    "tags", metadata.getTags(),
                    "category", metadata.getCategory(),
                    "channel", metadata.getOwner(),
                    "videoUrl", "/media/" + id + ".mp4",
                    "thumbnailUrl", Files.isRegularFile(store.resolve(id + ".webp")) ? "/media/" + id + ".webp" : ""
            ));
        }
        result.sort(Comparator.comparing(video -> String.valueOf(video.get("id"))));
        return result;
    }
}
