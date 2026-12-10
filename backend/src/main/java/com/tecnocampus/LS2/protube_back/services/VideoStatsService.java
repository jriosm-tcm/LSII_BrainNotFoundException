package com.tecnocampus.LS2.protube_back.services;

import com.tecnocampus.LS2.protube_back.comments.VideoCommentRepository;
import com.tecnocampus.LS2.protube_back.stats.VideoView;
import com.tecnocampus.LS2.protube_back.stats.VideoViewRepository;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.TimeUnit;
import java.util.function.LongSupplier;
import java.util.stream.Collectors;

@Service
public class VideoStatsService {
    private final VideoViewRepository views;
    private final VideoCommentRepository comments;
    private final VideoService videos;
    private final Clock clock;
    private final LongSupplier nanoTime;
    private final Map<ViewKey, Long> recentViews = new LinkedHashMap<>();
    private static final long VIEW_COOLDOWN_NANOS = TimeUnit.MINUTES.toNanos(2);
    private static final int MAX_TRACKED_CLIENTS = 10000;

    @org.springframework.beans.factory.annotation.Autowired
    public VideoStatsService(VideoViewRepository views, VideoCommentRepository comments, VideoService videos) {
        this(views, comments, videos, Clock.systemUTC(), System::nanoTime);
    }

    // Injectable time sources keep the cooldown and UTC boundaries deterministic in tests.
    VideoStatsService(VideoViewRepository views, VideoCommentRepository comments, VideoService videos,
                      Clock clock, LongSupplier nanoTime) {
        this.views = views;
        this.comments = comments;
        this.videos = videos;
        this.clock = clock;
        this.nanoTime = nanoTime;
    }

    private record ViewKey(String videoId, String client) {}
    public record Summary(long views, long comments) {}
    public record DailyViews(String date, long views) {}
    public record CreatorStats(long views, long comments, long viewsLast28Days,
                               List<DailyViews> dailyViews, String timezone) {}

    public Optional<Summary> stats(String videoId) {
        if (!videos.videoExists(videoId)) return Optional.empty();
        return Optional.of(new Summary(views.countByVideoId(videoId), comments.countByVideoId(videoId)));
    }

    public CreatorStats creatorStats(String videoId, String owner) throws IOException {
        videos.verifyOwner(videoId, owner);
        LocalDate firstDay = LocalDate.now(clock.withZone(ZoneOffset.UTC)).minusDays(27);
        var recent = views.findByVideoIdAndCreatedAtGreaterThanEqual(
                videoId, firstDay.atStartOfDay().toInstant(ZoneOffset.UTC));
        Map<LocalDate, Long> counts = recent.stream().filter(view -> view.getCreatedAt() != null)
                .collect(Collectors.groupingBy(view -> view.getCreatedAt().atZone(ZoneOffset.UTC).toLocalDate(),
                        Collectors.counting()));
        List<DailyViews> daily = new ArrayList<>();
        long total = 0;
        for (int day = 0; day < 28; day++) {
            LocalDate date = firstDay.plusDays(day);
            long count = counts.getOrDefault(date, 0L);
            total += count;
            daily.add(new DailyViews(date.toString(), count));
        }
        return new CreatorStats(views.countByVideoId(videoId), comments.countByVideoId(videoId),
                total, List.copyOf(daily), "UTC");
    }

    public Optional<Long> recordView(String videoId, String client) {
        if (!videos.videoExists(videoId)) return Optional.empty();
        ViewKey key = new ViewKey(videoId, client);
        synchronized (recentViews) {
            long now = nanoTime.getAsLong();
            Long previous = recentViews.get(key);
            if (previous == null || now - previous >= VIEW_COOLDOWN_NANOS) {
                views.save(new VideoView(videoId));
                // Remove expired keys in insertion order. Renewed keys move to the end.
                Iterator<Map.Entry<ViewKey, Long>> entries = recentViews.entrySet().iterator();
                while (entries.hasNext()) {
                    if (now - entries.next().getValue() < VIEW_COOLDOWN_NANOS) break;
                    entries.remove();
                }
                recentViews.remove(key);
                if (recentViews.size() >= MAX_TRACKED_CLIENTS) {
                    var oldest = recentViews.keySet().iterator();
                    oldest.next();
                    oldest.remove();
                }
                recentViews.put(key, now);
            }
        }
        return Optional.of(views.countByVideoId(videoId));
    }
}
