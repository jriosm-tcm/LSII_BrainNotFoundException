package com.tecnocampus.LS2.protube_back.services;

import com.tecnocampus.LS2.protube_back.comments.VideoCommentRepository;
import com.tecnocampus.LS2.protube_back.stats.VideoView;
import com.tecnocampus.LS2.protube_back.stats.VideoViewRepository;
import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicLong;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class VideoStatsServiceTest {
    private final VideoViewRepository views = mock(VideoViewRepository.class);
    private final VideoCommentRepository comments = mock(VideoCommentRepository.class);
    private final VideoService videos = mock(VideoService.class);
    private final AtomicLong time = new AtomicLong();
    private final VideoStatsService service = new VideoStatsService(views, comments, videos,
            Clock.fixed(Instant.parse("2026-12-09T12:00:00Z"), ZoneOffset.UTC), time::get);

    @Test
    void countsAgainAtExactCooldownBoundary() {
        when(videos.videoExists("7")).thenReturn(true);
        service.recordView("7", "client");
        time.set(TimeUnit.MINUTES.toNanos(2) - 1);
        service.recordView("7", "client");
        verify(views, times(1)).save(any(VideoView.class));
        time.incrementAndGet();
        service.recordView("7", "client");
        verify(views, times(2)).save(any(VideoView.class));
    }

    @Test
    void videoAndClientFormIndependentCooldownKeys() {
        when(videos.videoExists("7")).thenReturn(true);
        when(videos.videoExists("8")).thenReturn(true);
        service.recordView("7", "one");
        service.recordView("8", "one");
        service.recordView("7", "two");
        service.recordView("7", "one");
        verify(views, times(3)).save(any(VideoView.class));
    }

    @Test
    void missingVideoDoesNotWriteOrCountViews() {
        assertTrue(service.recordView("missing", "client").isEmpty());
        assertTrue(service.stats("missing").isEmpty());
        verifyNoInteractions(views, comments);
    }

    @Test
    void utcAnalyticsFillMissingDatesAndIgnoreFutureRecords() throws Exception {
        VideoView first = mock(VideoView.class);
        VideoView today = mock(VideoView.class);
        VideoView future = mock(VideoView.class);
        when(first.getCreatedAt()).thenReturn(Instant.parse("2026-11-12T00:00:00Z"));
        when(today.getCreatedAt()).thenReturn(Instant.parse("2026-12-09T03:00:00Z"));
        when(future.getCreatedAt()).thenReturn(Instant.parse("2026-12-10T00:00:00Z"));
        when(views.findByVideoIdAndCreatedAtGreaterThanEqual("7", Instant.parse("2026-11-12T00:00:00Z")))
                .thenReturn(List.of(first, today, future));
        var result = service.creatorStats("7", "owner");
        assertEquals(28, result.dailyViews().size());
        assertEquals(new VideoStatsService.DailyViews("2026-11-12", 1), result.dailyViews().getFirst());
        assertEquals(new VideoStatsService.DailyViews("2026-12-09", 1), result.dailyViews().getLast());
        assertEquals(0, result.dailyViews().get(1).views());
        assertEquals(2, result.viewsLast28Days());
        verify(videos).verifyOwner("7", "owner");
    }

    @Test
    void fullCooldownCacheEvictsOldestInsteadOfClearingEveryClient() {
        when(videos.videoExists("7")).thenReturn(true);
        for (int i = 0; i <= 10000; i++) service.recordView("7", "client-" + i);
        service.recordView("7", "client-9999");
        verify(views, times(10001)).save(any(VideoView.class));
        service.recordView("7", "client-0");
        verify(views, times(10002)).save(any(VideoView.class));
    }
}
