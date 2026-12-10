import { expect, test } from '@playwright/test';

test('keyboard skip navigation and accessible mobile navigation names', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Explore videos/ })).toBeVisible();
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to main content' });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  const search = page.getByRole('searchbox', { name: 'Search videos' });
  await search.focus();
  await expect(search.locator('..')).toHaveCSS('outline-style', 'solid');
  await page.setViewportSize({ width: 375, height: 812 });
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  for (const name of ['Home', 'My profile', 'Upload video', 'My videos', 'My video lists', 'ProTube Studio']) {
    await expect(nav.getByRole('link', { name, exact: true })).toBeVisible();
  }
  await nav.getByRole('link', { name: 'My profile', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
});

test('registration constraints are exposed and reduced motion is respected', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/register');
  await expect(page.getByLabel('Username', { exact: true })).toHaveAccessibleDescription('Use 3 to 30 letters, numbers or underscores.');
  await expect(page.getByLabel('Password', { exact: true })).toHaveAccessibleDescription('Use at least 8 characters.');
  const duration = await page.locator('.brand').evaluate(el => parseFloat(getComputedStyle(el).transitionDuration));
  expect(duration).toBeLessThan(0.001);
});
