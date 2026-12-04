import { expect, test, type APIRequestContext } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const fixture = resolve(__dirname, '../fixtures/smoke.mp4');
const password = 'TestPassword-12345!';

function newAccount() {
  const unique = Math.random().toString(36).slice(2, 10);
  return 'test-' + unique + '-' + Date.now().toString(36) + '@example.test';
}

async function csrfHeaders(request: APIRequestContext) {
  const response = await request.get('/api/auth/csrf');
  expect(response.ok()).toBeTruthy();
  const { headerName, token } = await response.json() as { headerName: string; token: string };
  return { [headerName]: token };
}

test('MVP: register, upload, watch, search, comment, reply, and owner restrictions', async ({ page, browser }) => {
  // page.request shares the browser's HttpOnly session cookie.
  const request = page.request;
  const owner = newAccount();
  const visitor = newAccount();
  const ownerUsername = 'owner_' + Date.now().toString(36);
  const visitorUsername = 'visitor_' + Date.now().toString(36);
  const videoTitle = 'E2E tutorial ' + Date.now().toString(36);

  await page.goto('/register');
  await page.getByLabel('Username', { exact: true }).fill(ownerUsername);
  await page.getByLabel('Email address').fill(owner);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByText('My account')).toBeVisible();

  const cookie = (await page.context().cookies()).find(entry => entry.name === 'PROTUBESESSION');
  expect(cookie?.httpOnly).toBe(true);
  expect(cookie?.sameSite).toBe('Lax');
  expect(await page.evaluate(() => document.cookie)).not.toContain('PROTUBESESSION');
  const creatorMe = await request.get('/api/auth/me');
  expect(creatorMe.ok()).toBeTruthy();
  const creatorHandle = (await creatorMe.json() as { publicName: string }).publicName;
  expect(creatorHandle).toBe(ownerUsername);

  const duplicate = await request.post('/api/auth/register', {
    headers: await csrfHeaders(request),
    data: { email: owner, password, username: ownerUsername },
  });
  expect(duplicate.status()).toBe(409);

  await page.goto('/profile');
  await page.reload();
  await expect(page.getByRole('heading', { name: 'My profile' })).toBeVisible();
  await expect(page.getByText('My account')).toBeVisible();

  await page.getByRole('link', { name: /Upload video/ }).click();
  await expect(page.getByRole('heading', { name: 'Upload video' })).toBeVisible();
  await page.getByLabel('Title').fill(videoTitle);
  await page.getByLabel('Description').fill('E2E upload and playback verification.');
  await page.getByLabel('Category').selectOption('Education');
  await page.getByLabel(/Tags \(comma-separated/i).fill('e2e, automation');
  await page.getByLabel(/Video file \(MP4/).setInputFiles(fixture);
  await page.getByRole('link', { name: /My profile/ }).click();
  await page.getByRole('link', { name: /Upload video/ }).click();
  await expect(page.getByLabel('Title')).toHaveValue(videoTitle);
  await expect(page.getByLabel('Description')).toHaveValue('E2E upload and playback verification.');
  await expect(page.getByLabel('Category')).toHaveValue('Education');
  await expect(page.getByLabel(/Tags \(comma-separated/i)).toHaveValue('e2e, automation');
  expect(await page.getByLabel(/Video file \(MP4/).evaluate(input => (input as HTMLInputElement).files?.[0]?.name))
    .toBe('smoke.mp4');
  await page.getByRole('button', { name: 'Publish video' }).click();
  await expect(page).toHaveURL(/\/my-videos$/);
  await expect(page.getByRole('button', { name: new RegExp(videoTitle) })).toBeVisible();

  const mine = await request.get('/api/videos/mine');
  expect(mine.ok()).toBeTruthy();
  const videos = await mine.json() as { id: string; title: string; tags: string[]; category: string }[];
  const uploaded = videos.find(video => video.title === videoTitle);
  expect(uploaded).toBeDefined();
  expect(uploaded?.category).toBe('Education');
  expect(uploaded?.tags).toEqual(['e2e', 'automation']);
  const id = uploaded!.id;

  const catalogResponse = await request.get('/api/videos');
  expect(catalogResponse.ok()).toBeTruthy();
  const catalog = await catalogResponse.json() as { id: string; channel: string }[];
  const published = catalog.find(video => video.id === id);
  expect(published?.channel).toBe(creatorHandle);
  expect(JSON.stringify(published)).not.toContain(owner);

  const mediaResponse = await request.get('/media/' + id + '.mp4');
  expect(mediaResponse.ok()).toBeTruthy();
  expect((await mediaResponse.body()).length).toBeGreaterThan(0);

  await page.getByRole('button', { name: new RegExp(videoTitle) }).click();
  await expect(page).toHaveURL(new RegExp('/watch/' + id + '$'));
  await expect(page.getByRole('heading', { name: videoTitle })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: videoTitle })).toBeVisible();

  await expect(page.getByText('My account')).toBeVisible();
  expect((await request.get('/api/auth/me')).status()).toBe(200);

  // An independent browser context has no session; public videos remain accessible.
  const baseURL = new URL(page.url()).origin;
  const anonymous = await browser.newContext({ baseURL });
  try {
    const anonymousPage = await anonymous.newPage();
    await anonymousPage.goto('/watch/' + id);
    await expect(anonymousPage.getByRole('heading', { name: videoTitle })).toBeVisible();
    await expect(anonymousPage.getByRole('link', { name: /Log in \/ Sign up/ }).first()).toBeVisible();
    const unauthorizedUpload = await anonymous.request.post('/api/videos/upload', {
      headers: await csrfHeaders(anonymous.request),
      multipart: {
        title: 'Guest upload', file: {
          name: 'test.mp4', mimeType: 'video/mp4', buffer: readFileSync(fixture),
        },
      },
    });
    expect(unauthorizedUpload.status()).toBe(401);
  } finally {
    await anonymous.close();
  }

  await page.goto('/');
  await page.getByLabel('Search videos').fill(videoTitle);
  await expect(page.getByRole('button', { name: new RegExp(videoTitle) })).toBeVisible();
  await page.getByRole('button', { name: new RegExp(videoTitle) }).click();

  const comment = 'Automatic comment ' + Date.now().toString(36);
  await expect(page.getByLabel('Search videos')).toHaveValue(videoTitle);
  await page.getByLabel('Write a comment').fill(comment);
  await page.getByRole('button', { name: 'Post comment' }).click();
  await expect(page.getByText(comment)).toBeVisible();
  await expect.poll(async () => {
    const response = await request.get('/api/videos/' + id + '/comments');
    expect(response.ok()).toBeTruthy();
    const publicComments = await response.json() as { author: string; content: string }[];
    expect(JSON.stringify(publicComments)).not.toContain(owner);
    return publicComments.find(entry => entry.content === comment)?.author
      ?? 'comment not found in ' + JSON.stringify(publicComments);
  }, { message: 'A new comment must appear in the public API without exposing its author email' })
    .toBe(creatorHandle);

  await page.getByRole('button', { name: 'Reply', exact: true }).first().click();
  const reply = 'Automatic reply ' + Date.now().toString(36);
  await page.getByLabel('Reply to ' + creatorHandle).fill(reply);
  await page.getByRole('button', { name: 'Post reply' }).click();
  await expect(page.getByText(reply)).toBeVisible();

  const visitorContext = await browser.newContext({ baseURL });
  try {
    const visitorRequest = visitorContext.request;
    const registerVisitor = await visitorRequest.post('/api/auth/register', {
      headers: await csrfHeaders(visitorRequest),
      data: { email: visitor, password, username: visitorUsername },
    });
    expect(registerVisitor.status()).toBe(201);
    const loginVisitor = await visitorRequest.post('/api/auth/login', {
      headers: await csrfHeaders(visitorRequest),
      form: { email: visitor, password },
    });
    expect(loginVisitor.status()).toBe(200);
    expect((await (await visitorRequest.get('/api/auth/me')).json()).email).toBe(visitor);
    const forbidden = await visitorRequest.put('/api/videos/' + id + '/metadata', {
      headers: await csrfHeaders(visitorRequest),
      data: { title: 'Unauthorized change', description: 'Should fail', tags: [], category: 'Other' },
    });
    expect(forbidden.status()).toBe(403);
  } finally {
    await visitorContext.close();
  }

  const notFound = await request.get('/api/videos/' + id + '/stats/view');
  // GET is not the statistics tracking method; the REST endpoint must reject it.
  expect([401, 403, 404, 405]).toContain(notFound.status());

  // Losing CSRF must not let an authenticated client modify data or log out.
  const missingCsrf = await request.post('/api/auth/logout');
  expect(missingCsrf.status()).toBe(403);
  const invalidCsrf = await request.post('/api/auth/logout', {
    headers: { 'X-CSRF-TOKEN': 'invalid-token' },
  });
  expect(invalidCsrf.status()).toBe(403);
  expect((await request.get('/api/auth/me')).status()).toBe(200);

  await page.getByRole('button', { name: 'Log out', exact: true }).first().click();
  await expect(page.getByRole('link', { name: /Log in \/ Sign up/ }).first()).toBeVisible();
  expect((await request.get('/api/auth/me')).status()).toBe(401);
  expect((await page.context().cookies()).some(entry => entry.name === 'PROTUBESESSION')).toBe(false);
  await page.goto('/my-videos');
  await expect(page).toHaveURL(/\/login/);
});

test('public search has an empty state and unknown videos show a not-found page', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Search videos').fill('no-such-video-xyz-rare-search');
  await expect(page.getByText(/No videos match your search/)).toBeVisible();
  await page.goto('/watch/99999999999999999');
  await expect(page.getByRole('heading', { name: 'Video not found' })).toBeVisible();
});
