import {test, expect} from '@playwright/test';

async function setLocation(page: import('@playwright/test').Page, region?: string, city?: string) {
  const headers: Record<string, string> = {};
  if (region) headers['x-test-geo-region'] = region;
  if (city) headers['x-test-geo-city'] = city;
  if (region || city) headers['x-test-geo-country'] = 'BR';
  await page.context().clearCookies();
  await page.setExtraHTTPHeaders(headers);
}

async function confirmAndCheckPublishedFeed(page: import('@playwright/test').Page) {
  await page.goto('/');
  await expect(page.getByRole('heading', {name: 'Você tem 18 anos ou mais?'})).toBeVisible();
  await expect(page.getByRole('img', {name: 'Foto de perfil de Aninha Delarosa'})).toBeVisible();
  await page.getByRole('button', {name: /Sim, tenho 18 anos/}).click();
  await expect.poll(() => page.locator('.post-slide').count()).toBe(4);
  await expect(page.locator('.post-slide video')).toHaveCount(2);
  const response = await page.request.get('/api/posts');
  expect(response.ok()).toBeTruthy();
  const posts = await response.json();
  expect(posts).toHaveLength(4);
  expect(posts.every((post: {published: boolean}) => post.published)).toBe(true);
  const videos = posts.filter((post: {type: string}) => post.type === 'video');
  expect(videos).toHaveLength(2);
  expect(videos.map((post: {media: string}) => post.media)).toEqual([
    'https://videos.pexels.com/video-files/3195394/3195394-sd_640_360_25fps.mp4',
    'https://videos.pexels.com/video-files/8496824/8496824-hd_1080_1920_25fps.mp4',
  ]);
}

test('age gate opens the previous feed with its published photo and video posts', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await setLocation(page, 'SP', 'São Paulo');
  await confirmAndCheckPublishedFeed(page);
});

test('DDD 51, 55, 48 and RJ visitors can load the published feed', async ({page}) => {
  const locations = [
    ['RS', 'Porto Alegre'],
    ['RS', 'Santa Maria'],
    ['SC', 'Florianópolis'],
    ['RJ', 'Rio de Janeiro'],
    ['RJ', 'Campos dos Goytacazes'],
    ['RJ', 'Volta Redonda'],
  ];
  for (const [region, city] of locations) {
    await setLocation(page, region, city);
    await confirmAndCheckPublishedFeed(page);
  }
});

test('feed is available when geolocation headers are missing', async ({page}) => {
  await setLocation(page);
  await confirmAndCheckPublishedFeed(page);
});
