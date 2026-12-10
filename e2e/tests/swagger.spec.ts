import { expect, test } from '@playwright/test';

test('Swagger UI loads the real OpenAPI contract from the Spring Boot application', async ({ page }) => {
  const response = await page.request.get('/v3/api-docs');
  expect(response.ok()).toBeTruthy();
  const spec = await response.json();
  expect(spec.info.title).toBe('ProTube REST API');
  expect(spec.paths['/api/auth/login'].post.requestBody.content['application/x-www-form-urlencoded']).toBeTruthy();
  expect(spec.paths['/api/videos/upload'].post.security).toEqual([{ sessionCookie: [], csrfToken: [] }]);
  expect(spec.paths['/api/videos'].get.responses['200'].content['application/json'].schema.type).toBe('array');
  await page.goto('/swagger-ui.html');
  await expect(page.getByRole('heading', { name: /ProTube REST API/ })).toBeVisible();
  await expect(page.getByText('List playable videos', { exact: true })).toBeVisible();
  await expect(page.getByText('Sign in', { exact: true })).toBeVisible();
});
