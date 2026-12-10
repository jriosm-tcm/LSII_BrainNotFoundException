import { expect, test } from '@playwright/test';

const videos = Array.from({ length: 25 }, (_, index) => ({
  id: String(index + 1000), title: 'Category video ' + String(index + 1).padStart(2, '0'),
  description: '', channel: 'fixture_creator', videoUrl: '/media/42.mp4',
  thumbnailUrl: '', tags: [], category: index < 13 ? 'Education' : 'Music',
}));

test('light theme changes actual colors and persists across routes and reload', async ({ page }) => {
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Light theme' });
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await toggle.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(246, 247, 248)');
  await page.reload();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/login');
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.auth-card')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await toggle.click();
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(11, 11, 12)');
});

test('category filter applies before pagination and survives reload', async ({ page }) => {
  await page.route('**/api/videos', route => route.fulfill({ json: videos }));
  await page.goto('/?page=2');
  const cards = page.getByRole('region', { name: 'Available videos' }).getByRole('button');
  await expect(cards.first()).toContainText('Category video 13');
  await page.getByLabel('Filter by category').selectOption('Music');
  await expect(page).toHaveURL(/category=Music$/);
  await expect(cards).toHaveCount(12);
  await expect(cards.first()).toContainText('Category video 14');
  await expect(page.getByRole('navigation', { name: 'Catalog pagination' })).toHaveCount(0);
  await page.reload();
  await expect(page.getByLabel('Filter by category')).toHaveValue('Music');
  await page.getByLabel('Filter by category').selectOption('');
  await expect(page.getByRole('navigation', { name: 'Catalog pagination' })).toBeVisible();
});

test('share exposes the canonical public watch link', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await page.getByRole('region', { name: 'Available videos' }).getByRole('button').first().click();
  await expect(page.locator('video')).toBeVisible();
  await page.getByRole('button', { name: 'Share video' }).click();
  await expect(page.getByText('Link copied', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(page.url());
});
