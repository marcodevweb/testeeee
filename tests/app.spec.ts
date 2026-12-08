import {test, expect} from '@playwright/test';

const CHANNEL = 'https://whatsapp.com/channel/0029Vb9z7ElKgsNmwtsQTn1S';

async function simulateLocation(page: import('@playwright/test').Page, region?: string, city?: string) {
  const headers: Record<string, string> = {};
  if (region) headers['x-test-geo-region'] = region;
  if (city) headers['x-test-geo-city'] = city;
  if (region || city) headers['x-test-geo-country'] = 'BR';
  await page.setExtraHTTPHeaders(headers);
  await page.context().clearCookies();
}

test('age gate keeps the profile photo and redirects to WhatsApp', async ({page}) => {
  await page.route('https://whatsapp.com/**', route => route.fulfill({
    status: 200,
    contentType: 'text/html',
    body: '<title>Canal simulado para teste</title>',
  }));
  await simulateLocation(page, 'SP', 'São Paulo');
  await page.setViewportSize({width: 390, height: 844});
  await page.goto('/');

  await expect(page.getByRole('heading', {name: 'Você tem 18 anos ou mais?'})).toBeVisible();
  await expect(page.getByRole('img', {name: 'Foto de perfil de Aninha Delarosa'})).toBeVisible();
  await expect(page.locator('.age-card')).toBeVisible();
  await expect(page.locator('.post-slide')).toHaveCount(0);
  await page.getByRole('button', {name: /Sim, tenho 18 anos/}).click();
  await expect(page).toHaveURL(CHANNEL);
  await expect(page).toHaveTitle('Canal simulado para teste');
});

test('removes regional blocks for DDD 51, 55, 48 and Rio de Janeiro', async ({page}) => {
  await page.route('https://whatsapp.com/**', route => route.fulfill({
    status: 200, contentType: 'text/html', body: '<title>Canal simulado</title>',
  }));
  const locations = [
    ['RS', 'Porto Alegre'], // DDD 51
    ['RS', 'Santa Maria'], // DDD 55
    ['SC', 'Florianópolis'], // DDD 48
    ['RJ', 'Rio de Janeiro'], // DDD 21
    ['RJ', 'Campos dos Goytacazes'], // DDD 22
    ['RJ', 'Volta Redonda'], // DDD 24
    ['SP', 'São Paulo'],
    ['AM', 'Manaus'],
  ];

  for (const [region, city] of locations) {
    await simulateLocation(page, region, city);
    await page.goto('/');
    await page.getByRole('button', {name: /Sim, tenho 18 anos/}).click();
    await expect(page).toHaveURL(CHANNEL);
    await expect(page).toHaveTitle('Canal simulado');
  }
});

test('allows the redirect when location data is unavailable', async ({page}) => {
  await page.route('https://whatsapp.com/**', route => route.fulfill({
    status: 200, contentType: 'text/html', body: '<title>Canal simulado</title>',
  }));
  await simulateLocation(page);
  await page.goto('/');
  await page.getByRole('button', {name: /Sim, tenho 18 anos/}).click();
  await expect(page).toHaveURL(CHANNEL);
  await expect(page).toHaveTitle('Canal simulado');
});
