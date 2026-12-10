import type { Video } from '../types';

export function recommendVideos(video: Video, catalog: Video[], limit = 8): Video[] {
  const tags = new Set(video.tags ?? []);
  return catalog
    .filter(item => item.id !== video.id)
    .map(item => ({
      item,
      score: (item.category === video.category ? 3 : 0)
        + (item.channel === video.channel ? 2 : 0)
        + (item.tags ?? []).filter(tag => tags.has(tag)).length,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ item }) => item);
}
