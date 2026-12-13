import { expect, test } from '@playwright/test';

test('build carrega imagens e fontes com CSP e sem erros no console', async ({ page, baseURL }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });

  const response = await page.goto('./');
  expect(response.ok()).toBeTruthy();
  await expect(page).toHaveTitle('Arthur Fernandes | Desenvolvedor de Software');
  await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveAttribute(
    'content', /default-src 'none'; script-src 'self'/,
  );

  const basePath = new URL(baseURL).pathname;
  const favicon = new URL(await page.locator('link[rel="icon"]').getAttribute('href'), baseURL);
  expect(favicon.pathname).toBe(`${basePath}favicon.svg`);
  expect((await page.request.get(`${baseURL}favicon.svg`)).ok()).toBeTruthy();

  const images = await page.locator('main img').evaluateAll(async (elements) => {
    for (const element of elements) element.loading = 'eager';
    await Promise.all(elements.map((element) => element.decode()));
    await document.fonts.ready;
    return elements.map((element) => new URL(element.currentSrc).pathname);
  });
  expect(images).toHaveLength(13);
  expect(images.every((path) => path.startsWith(`${basePath}images/`))).toBeTruthy();
  await expect.poll(() => page.evaluate(() => document.fonts.check('16px Inter'))).toBeTruthy();
  expect(errors).toEqual([]);
});

test('menu mobile navega sem overflow e fecha com Escape', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto('./#projetos');
  const toggle = page.getByRole('button', { name: 'Abrir menu' });
  const nav = page.locator('#main-nav');
  await toggle.click();
  await expect(nav.getByRole('link', { name: 'Projetos' })).toHaveAttribute('aria-current', 'location');
  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  await nav.getByRole('link', { name: 'Sobre mim' }).click();
  await expect(page).toHaveURL(/#sobre$/);
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
});

test('teclado, projetos e destinos externos', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./');
  const skipLink = page.getByRole('link', { name: 'Pular para o conteúdo' });
  await expect(skipLink).toBeAttached();
  await page.keyboard.press('Tab');
  await expect(skipLink).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  await page.getByRole('link', { name: 'Explorar projetos' }).click();
  await expect(page.locator('.scroll-nav a[href="#projetos"]')).toHaveAttribute('aria-current', 'location');

  const details = page.locator('#projetos details').first();
  await details.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(details).toHaveAttribute('open', '');
  await expect(page.getByText('Reunir descoberta de jogos', { exact: false })).toBeVisible();

  const screens = page.getByRole('article', { name: 'BuscaGames' }).locator('.project-screens');
  await expect(screens).not.toHaveAttribute('open');
  await screens.getByText('Ver telas do BuscaGames').focus();
  await page.keyboard.press('Enter');
  await expect(screens).toHaveAttribute('open', '');
  await expect(screens.getByRole('img')).toHaveCount(2);
  await expect(screens.getByText('Catálogo no celular')).toBeVisible();

  const luminus = page.getByRole('article', { name: 'Luminus' });
  await expect(luminus.getByRole('img', { name: /medindo 450 lux/ })).toBeVisible();
  await luminus.getByText('Ver telas do Luminus').click();
  await expect(luminus.locator('.project-screens').getByRole('img')).toHaveCount(3);

  const sensorial = page.getByRole('article', { name: 'SensoriAll' });
  await expect(sensorial.getByRole('img', { name: /Ativar proteção/ })).toBeVisible();
  await expect(sensorial.getByText('Kotlin')).toBeVisible();
  await sensorial.getByText('Ver telas do SensoriAll').click();
  const sensorialScreens = sensorial.locator('.project-screens');
  await expect(sensorialScreens.getByRole('img')).toHaveCount(3);
  await expect(sensorialScreens.getByText('Gráficos de sensores')).toBeVisible();

  const external = page.locator('a[target="_blank"]');
  for (const link of await external.all()) {
    const destination = new URL(await link.getAttribute('href'));
    expect(destination.protocol).toBe('https:');
    const rel = (await link.getAttribute('rel')).split(/\s+/);
    expect(rel).toEqual(expect.arrayContaining(['noopener', 'noreferrer']));
  }
});

test('amplia as capas e miniaturas dos projetos Android no desktop e no celular', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./#projetos');

  const luminus = page.getByRole('article', { name: 'Luminus' });
  const cover = luminus.getByRole('button', { name: 'Ampliar Luminus · Iluminação moderada' });
  const dialog = page.getByRole('dialog');
  await cover.focus();
  await page.keyboard.press('Enter');
  await expect(dialog).toHaveAccessibleName('Luminus · Iluminação moderada');
  await expect(dialog.getByRole('button', { name: 'Fechar imagem ampliada' })).toBeFocused();
  await expect(dialog.getByRole('img')).toHaveAttribute('src', await cover.locator('img').getAttribute('src'));
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(cover).toBeFocused();

  await luminus.getByText('Ver telas do Luminus').click();
  const luminusThumbnail = luminus.getByRole('button', { name: 'Ampliar Iluminação intensa' });
  await luminusThumbnail.click();
  await expect(dialog).toHaveAccessibleName('Iluminação intensa');
  await page.keyboard.press('Escape');
  await expect(luminusThumbnail).toBeFocused();

  await page.setViewportSize({ width: 360, height: 780 });
  const sensorial = page.getByRole('article', { name: 'SensoriAll' });
  const sensorialCover = sensorial.getByRole('button', { name: 'Ampliar SensoriAll · Painel de proteção' });
  const close = dialog.getByRole('button', { name: 'Fechar imagem ampliada' });
  await sensorialCover.click();
  await expect(dialog).toHaveAccessibleName('SensoriAll · Painel de proteção');
  await close.click();
  await expect(sensorialCover).toBeFocused();

  await sensorial.getByText('Ver telas do SensoriAll').click();
  const thumbnail = sensorial.getByRole('button', { name: 'Ampliar Gráficos de sensores' });
  const thumbnailSize = await thumbnail.locator('img').boundingBox();
  await thumbnail.click();
  await expect(dialog).toHaveAccessibleName('Gráficos de sensores');
  const enlarged = dialog.getByRole('img');
  await expect(enlarged).toBeVisible();
  const enlargedSize = await enlarged.boundingBox();
  expect(enlargedSize.width).toBeGreaterThan(thumbnailSize.width);
  expect(enlargedSize.x + enlargedSize.width).toBeLessThanOrEqual(360);
  expect(enlargedSize.y + enlargedSize.height).toBeLessThanOrEqual(780);
  await close.click();
  await expect(dialog).toBeHidden();
  await expect(thumbnail).toBeFocused();
});
