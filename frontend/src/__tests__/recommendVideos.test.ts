import { recommendVideos } from '../utils/recommendVideos';
import type { Video } from '../types';

const video: Video = {
  id: '1', title: 'Java', description: '', channel: 'alice', category: 'Education',
  tags: ['java'], videoUrl: '/media/1.mp4', thumbnailUrl: '',
};
it('ranks related content, excludes the current video and respects the limit', () => {
  const unrelated = { ...video, id: '2', category: 'Other', channel: 'bob', tags: [] };
  const sameCreator = { ...unrelated, id: '3', channel: 'alice' };
  const sameCategoryAndTag = { ...unrelated, id: '4', category: 'Education', tags: ['java'] };
  const catalog = [video, unrelated, sameCreator, sameCategoryAndTag];
  expect(recommendVideos(video, catalog, 2).map(item => item.id)).toEqual(['4', '3']);
  expect(catalog.map(item => item.id)).toEqual(['1', '2', '3', '4']);
});
it('returns no suggestions for a catalog containing only the current video', () => {
  expect(recommendVideos(video, [video])).toEqual([]);
});
