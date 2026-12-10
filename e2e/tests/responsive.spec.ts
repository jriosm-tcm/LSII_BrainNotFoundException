import { expect, test, type Page } from '@playwright/test';

const widths = [320, 768, 1440];

async function checkReflow(page: Page, width: number, route: string) {
  await page.setViewportSize({ width, height: 900 });
  const result = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
  }));
  expect(result.document, `${route} at ${width}px must not overflow horizontally`).toBeLessThanOrEqual(result.viewport + 1);
}

test('public catalog, watch and authentication reflow across screen sizes', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Explore videos/ })).toBeVisible();
  const catalog = page.getByRole('region', { name: 'Available videos' });
  await expect(catalog.getByRole('button').first()).toBeVisible();
  for (const width of widths) await checkReflow(page, width, 'catalog');
  await catalog.getByRole('button').first().click();
  await expect(page.locator('video')).toBeVisible();
  for (const width of widths) await checkReflow(page, width, 'watch');
  await page.goto('/register');
  await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  for (const width of widths) await checkReflow(page, width, 'register');
  await page.goto('/login');
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
  for (const width of widths) await checkReflow(page, width, 'login');
});

test('authenticated pages reflow across screen sizes', async ({ page }) => {
  test.setTimeout(90000);
  const suffix = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  await page.goto('/register');
  await page.getByLabel('Username', { exact: true }).fill('responsive_' + suffix);
  await page.getByLabel('Email address').fill('responsive-' + suffix + '@example.test');
  await page.getByLabel('Password', { exact: true }).fill('TestPassword-12345!');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByRole('link', { name: /My account/ })).toBeVisible();
  const routes = [
    ['/profile', 'My profile'],
    ['/upload', 'Upload video'],
    ['/my-videos', 'My videos'],
    ['/library', 'My video lists'],
    ['/studio', 'ProTube Studio'],
  ];
  for (const [route, heading] of routes) {
    await page.goto(route);
    await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible();
    for (const width of widths) await checkReflow(page, width, route);
  }
});
