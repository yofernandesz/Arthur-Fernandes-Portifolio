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
  expect(images).toHaveLength(20);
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

test('controle de luz troca a captura do Luminus e competências levam ao projeto', async ({ page }) => {
  await page.goto('./#projetos');
  const luminus = page.getByRole('article', { name: 'Luminus' });
  const light = luminus.getByRole('slider', { name: 'Mude a luz do ambiente' });
  await expect(light).toHaveAttribute('aria-valuetext', '450 lux, Iluminação moderada');
  await light.focus();
  await page.keyboard.press('ArrowRight');
  await expect(light).toHaveAttribute('aria-valuetext', '1.200 lux, Iluminação intensa');
  await expect(luminus.locator('.project-stage').getByRole('img')).toHaveAttribute('src', /iluminacao-intensa/);
  await page.keyboard.press('Home');
  await expect(luminus.locator('.project-stage').getByRole('img')).toHaveAttribute('src', /ambiente-escuro/);

  await page.getByRole('link', { name: /^React ?, usado em BuscaGames/ }).click();
  await expect(page).toHaveURL(/#project-buscagames$/);
  await expect(page.getByRole('heading', { name: 'BuscaGames' })).toBeInViewport();
});

test('copo do Soares Açaí reage às escolhas pelo teclado e pelo toque', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto('./#project-soares-acai');
  const soares = page.getByRole('article', { name: 'Soares Açaí' });
  await expect(soares.getByRole('img', { name: 'Copo ilustrado de açaí com morango, banana e leite condensado' })).toBeVisible();
  await soares.locator('.cup').scrollIntoViewIfNeeded();
  await expect(soares.locator('.topping.is-in')).toHaveCount(6);

  const kiwi = soares.getByRole('button', { name: 'Kiwi' });
  await expect(kiwi).toHaveAttribute('aria-pressed', 'false');
  await kiwi.focus();
  await page.keyboard.press('Enter');
  await expect(kiwi).toHaveAttribute('aria-pressed', 'true');
  await expect(soares.locator('.topping.is-in')).toHaveCount(9);
  for (const name of ['Morango', 'Banana', 'Kiwi', 'Leite condensado']) await soares.getByRole('button', { name }).click();
  await expect(soares.getByRole('img', { name: 'Copo ilustrado de açaí puro' })).toBeVisible();
  await expect(soares.locator('.topping.is-in')).toHaveCount(0);

  for (const button of await soares.locator('.cup-options button').all()) {
    expect((await button.boundingBox()).height).toBeGreaterThanOrEqual(44);
  }
});

test('presente do For You abre pelo teclado, revela a tela e pode ser embrulhado de novo', async ({ page }) => {
  await page.goto('./#project-for-you');
  const gift = page.getByRole('article', { name: 'For You' });
  const bow = gift.getByRole('button', { name: 'Puxar a fita e abrir o presente' });
  const screen = gift.getByRole('button', { name: 'Ampliar For You · A lua e o tempo juntos' });
  await expect(bow).toBeVisible();
  // Fechado, o conteúdo fica fora do alcance do teclado e de leitores de tela.
  const reachable = () => screen.evaluate((element) => { element.focus(); return document.activeElement === element; });
  expect(await reachable()).toBe(false);
  await bow.focus();
  await page.keyboard.press('Enter');
  await expect(bow).toBeHidden();
  const control = gift.getByRole('button', { name: 'Embrulhar de novo' });
  await expect(control).toBeFocused();
  await screen.click();
  await expect(page.getByRole('dialog')).toHaveAccessibleName('For You · A lua e o tempo juntos');
  await page.keyboard.press('Escape');
  await expect(screen).toBeFocused();
  await control.click();
  await expect(bow).toBeVisible();
  expect(await reachable()).toBe(false);
});

test('laço do For You responde ao arraste, com volta quando o puxão é curto', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./#project-for-you');
  const gift = page.getByRole('article', { name: 'For You' });
  const bow = gift.locator('.gift-bow');
  await bow.scrollIntoViewIfNeeded();
  const height = () => gift.evaluate((element) => element.offsetHeight);
  const before = await height();
  const pull = async (distance) => {
    const box = await bow.boundingBox();
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 3];
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + distance, y, { steps: 6 });
    await expect(bow).toHaveClass(/is-pulled/);
    await page.mouse.up();
  };
  await pull(40);
  await expect(bow).not.toHaveClass(/is-pulled/);
  await expect(bow).toBeVisible();
  await pull(140);
  await expect(gift.getByRole('button', { name: 'Embrulhar de novo' })).toBeFocused({ timeout: 10_000 });
  await expect(bow).toBeHidden();
  // Abrir o presente não pode empurrar o resto da página.
  expect(await height()).toBe(before);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test('faixas de competências se movem em sentidos opostos e podem ser paradas', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./#competencias');
  const tracks = page.locator('.skill-track');
  await page.locator('.skill-group').nth(1).scrollIntoViewIfNeeded();
  // Poucas cópias bastam: a faixa não pode crescer com o próprio conteúdo.
  expect(await tracks.nth(1).locator('ul').count()).toBeLessThan(5);
  const shift = (index) => tracks.nth(index).evaluate(async (track) => {
    const x = () => new DOMMatrix(getComputedStyle(track).transform).e;
    const width = track.firstElementChild.getBoundingClientRect().width;
    const start = x();
    await new Promise((resolve) => { setTimeout(resolve, 500); });
    // Desconta a volta do laço quando ela acontece durante a medição.
    return ((x() - start + width * 1.5) % width) - width / 2;
  });
  expect(await shift(0)).toBeLessThan(-1);
  expect(await shift(1)).toBeGreaterThan(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);

  const link = page.getByRole('link', { name: /^APIs REST ?, usado em SensoriAll/ });
  await page.getByRole('link', { name: /^Node.js ?, usado em BuscaGames/ }).focus();
  await page.keyboard.press('Tab');
  await expect(link).toBeFocused();
  await expect(link).toBeInViewport({ ratio: 1 });

  await page.getByRole('button', { name: 'Parar e ver a lista' }).click();
  await expect(tracks.first().locator('ul')).toHaveCount(1);
  await expect(tracks.first()).toHaveCSS('transform', 'none');
  await expect(page.getByRole('button', { name: 'Retomar movimento' })).toBeVisible();
});

test('não há rolagem horizontal entre 320 e 2560 px', async ({ page }) => {
  await page.goto('./');
  for (const width of [320, 390, 600, 768, 900, 1024, 1200, 1440, 1920, 2560]) {
    await page.setViewportSize({ width, height: 900 });
    // body usa overflow-x: clip; por isso a medida considera os elementos, e não só o documento.
    const overflowing = await page.locator('main :is(h1, h2, h3, p, a, button, li, dd, input), footer a').evaluateAll(
      (elements, limit) => elements.filter((element) => element.getBoundingClientRect().right > limit + 1)
        .map((element) => element.textContent), width,
    );
    expect(overflowing, `${width}px`).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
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
