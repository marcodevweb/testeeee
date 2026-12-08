import {test, expect} from '@playwright/test';

const CHANNEL = 'https://whatsapp.com/channel/0029Vb9z7ElKgsNmwtsQTn1S';

async function setLocation(page: import('@playwright/test').Page, region: string, city: string) {
  await page.context().clearCookies();
  await page.setExtraHTTPHeaders({
    'x-test-geo-country': 'BR',
    'x-test-geo-region': region,
    'x-test-geo-city': city,
  });
}

test('pressel preserves age gate and profile image, then redirects allowed visitors', async ({page}) => {
  await page.route('https://whatsapp.com/**', route => route.fulfill({
    status: 200,
    contentType: 'text/html',
    body: '<title>Canal simulado para teste</title>',
  }));
  await setLocation(page, 'SP', 'São Paulo');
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

test('blocks DDD 51, 55, 48 and every RJ city before redirecting', async ({page}) => {
  const blocked = [
    ['RS', 'Porto Alegre'], // DDD 51
    ['RS', 'Santa Maria'], // DDD 55
    ['SC', 'Florianópolis'], // DDD 48
    ['RJ', 'Rio de Janeiro'],
    ['RJ', 'Campos dos Goytacazes'],
  ];

  for (const [region, city] of blocked) {
    let whatsappRequested = false;
    await page.route('https://whatsapp.com/**', route => {
      whatsappRequested = true;
      return route.fulfill({status: 200, body: 'unexpected redirect'});
    });
    await setLocation(page, region, city);
    await page.goto('/');
    await page.getByRole('button', {name: /Sim, tenho 18 anos/}).click();
    await expect(page.getByRole('heading', {name: 'Conteúdo indisponível'})).toBeVisible();
    await expect(page.getByRole('button', {name: 'Sair'})).toBeVisible();
    await expect(page.locator('.age-mark img')).toHaveCount(0);
    expect(whatsappRequested).toBe(false);
    expect((await page.request.post('/api/access/check', {headers: {
      'x-test-geo-country': 'BR', 'x-test-geo-region': region, 'x-test-geo-city': city,
    }})).status()).toBe(403);
    await page.unroute('https://whatsapp.com/**');
  }
});

test('allows cities outside the restricted DDDs and RJ', async ({page}) => {
  await page.route('https://whatsapp.com/**', route => route.fulfill({
    status: 200, contentType: 'text/html', body: '<title>Canal simulado</title>',
  }));
  const allowed = [['RS', 'Pelotas'], ['SC', 'Joinville'], ['SP', 'São Paulo']];
  for (const [region, city] of allowed) {
    await setLocation(page, region, city);
    await page.goto('/');
    await page.getByRole('button', {name: /Sim, tenho 18 anos/}).click();
    await expect(page).toHaveURL(CHANNEL);
    await expect(page).toHaveTitle('Canal simulado');
  }
});

test('fails closed when visitor location cannot be verified', async ({page}) => {
  await page.context().clearCookies();
  await page.setExtraHTTPHeaders({'x-test-geo-country': 'BR'});
  await page.goto('/');
  await page.getByRole('button', {name: /Sim, tenho 18 anos/}).click();
  await expect(page.getByRole('heading', {name: 'Não foi possível verificar o acesso'})).toBeVisible();
  await expect(page.getByRole('button', {name: 'Tentar novamente'})).toBeVisible();
  expect(page.url()).toContain('127.0.0.1:4187');
});
