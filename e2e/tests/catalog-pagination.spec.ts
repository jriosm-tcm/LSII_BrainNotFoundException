import { expect, test } from '@playwright/test';

// Deterministic catalog response: exercises real browser rendering/routing without
// uploading dozens of videos. Existing MVP E2E covers the real backend and media.
const videos = Array.from({ length: 25 }, (_, index) => ({
  id: String(index + 1000), title: 'Pagination video ' + String(index + 1).padStart(2, '0'),
  description: '', channel: 'fixture_creator', videoUrl: '/media/42.mp4',
  thumbnailUrl: '', tags: [], category: 'Education',
}));

test('catalog pagination supports navigation, reload, search and mobile layout', async ({ page }) => {
  await page.route('**/api/videos', route => route.fulfill({ json: videos }));
  await page.route('**/api/videos/search?*', route => route.fulfill({ json: videos.slice(0, 13) }));
  await page.goto('/');
  const cards = page.getByRole('region', { name: 'Available videos' }).getByRole('button');
  const nav = page.getByRole('navigation', { name: 'Catalog pagination' });
  await expect(cards).toHaveCount(12);
  await expect(nav.getByRole('button', { name: 'Previous' })).toBeDisabled();
  await nav.getByRole('button', { name: 'Next' }).click();
  await expect(page).toHaveURL(/page=2$/);
  await expect(cards.first()).toContainText('Pagination video 13');
  await page.reload();
  await expect(cards.first()).toContainText('Pagination video 13');
  await nav.getByRole('button', { name: 'Next' }).click();
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText('Pagination video 25');
  await expect(nav.getByRole('button', { name: 'Next' })).toBeDisabled();
  await page.goBack();
  await expect(cards.first()).toContainText('Pagination video 13');
  await page.setViewportSize({ width: 375, height: 812 });
  await page.getByRole('searchbox', { name: 'Search videos' }).fill('java');
  await expect(page).toHaveURL(/\?q=java$/);
  await expect(nav.getByRole('status')).toContainText('of 13 videos');
  await expect(cards.first()).toContainText('Pagination video 01');
  await nav.getByRole('button', { name: 'Next' }).click();
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText('Pagination video 13');
  await expect(nav.getByRole('button', { name: 'Next' })).toBeDisabled();
});
