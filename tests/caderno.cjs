const { chromium } = require('playwright');

const { PNG } = require('pngjs');

const fs = require('fs'),
  path = require('path'),
  assert = require('assert/strict');

const referenceWords = [
  {
    word: 'Wander',
    description: 'Caminhar sem um destino definido, deixando a curiosidade escolher o caminho.',
    useCase: 'We wandered through the old town until we found a tiny bookshop.',
  },
  {
    word: 'Glimpse',
    description: 'Ver algo rapidamente ou por um breve instante.',
    useCase: 'I caught a glimpse of the ocean between the buildings.',
  },
  {
    word: 'Unfold',
    description: 'Desdobrar, abrir ou se revelar aos poucos.',
    useCase: 'We watched the story unfold through a series of letters.',
  },
  {
    word: 'Stillness',
    description: 'Estado de quietude, sem movimento ou ruído.',
    useCase: 'The stillness of the lake made the morning feel peaceful.',
  },
  {
    word: 'Remarkable',
    description: 'Extraordinário ou digno de atenção; notável.',
    useCase: 'She made remarkable progress in just a few weeks.',
  },
];

const ownUrl = process.env.TEST_OWN_ASK_URL || 'http://localhost:3000/ask';

(async () => {
  const browser = await chromium.launch({
    headless: true,
    channel: process.env.CADERNO_CHROMIUM_CHANNEL,
    args:
      process.env.CADERNO_CHROMIUM_SINGLE_PROCESS === '1'
        ? ['--single-process', '--disable-gpu']
        : [],
  });
  const page = await browser.newPage({ deviceScaleFactor: 1, reducedMotion: 'reduce' });

  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));

  const geometry = () =>
    page
      .locator('header,h1,article,article h2,section,section button')
      .evaluateAll((nodes) =>
        nodes.map((n) => [
          n.tagName,
          ...['x', 'y', 'width', 'height'].map((k) => Math.round(n.getBoundingClientRect()[k])),
        ]),
      );
  const out = path.resolve('test-results');
  fs.mkdirSync(out, { recursive: true });

  const results = [];
  let startupRequests = 0;
  const startupLayout = () =>
    page
      .locator('section, form')
      .evaluateAll((nodes) => nodes.map((node) => Math.round(node.getBoundingClientRect().top)));

  let loadingLayout;
  await page.route(ownUrl, async (route) => {
    startupRequests++;
    assert.equal(route.request().method(), 'GET');
    await page.getByText('Carregando a primeira coleção…').waitFor();
    assert.equal(await page.locator('article').count(), 0);
    if (page.viewportSize().width === 390) {
      await page.evaluate(() => document.fonts.ready);
      loadingLayout = await startupLayout();
    }
    await route.fulfill({
      json: referenceWords,
      headers: { 'Access-Control-Allow-Origin': '*' },
    });
  });

  for (const [type, width, height] of [
    ['desktop', 1920, 1080],
    ['mobile', 390, 1220],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto(process.env.TEST_URL || 'http://localhost:5173');
    await page.getByRole('heading', { name: referenceWords[0].word }).waitFor();
    assert.equal(await page.locator('select').inputValue(), 'BFF do grupo');
    assert.deepEqual(
      await page.locator('li button [lang="en"]').allTextContents(),
      referenceWords.map(({ word }) => word),
    );
    assert.equal(startupRequests, results.length / 5 + 1);

    await page.evaluate(() => document.fonts.ready);
    if (type === 'mobile') assert.deepEqual(await startupLayout(), loadingLayout);
    for (let i = 0; i < 5; i++) {
      await page.locator('li button').nth(i).click();
      await page.mouse.move(0, 0);
      await page.locator('li button').nth(i).blur();
      await page.evaluate(() => window.scrollTo(0, 0));
      assert.equal(
        await page.locator('article h2').innerText(),
        ['Wander', 'Glimpse', 'Unfold', 'Stillness', 'Remarkable'][i],
      );

      const name = type + '-0' + (i + 1) + '.png';
      const current = PNG.sync.read(await page.screenshot({ path: path.join(out, name) }));
      const ref = PNG.sync.read(fs.readFileSync(path.resolve('frames', name)));
      const diff = new PNG({ width, height });
      let changed = 0;
      let overEight = 0;
      let absoluteRgbError = 0;

      for (let p = 0; p < width * height * 4; p += 4) {
        const red = Math.abs(current.data[p] - ref.data[p]);
        const green = Math.abs(current.data[p + 1] - ref.data[p + 1]);
        const blue = Math.abs(current.data[p + 2] - ref.data[p + 2]);
        const rgbDifference = Math.max(red, green, blue);
        const rgbaDifference = Math.max(
          rgbDifference,
          Math.abs(current.data[p + 3] - ref.data[p + 3]),
        );
        if (rgbaDifference > 0) changed++;
        if (rgbDifference > 8) overEight++;
        absoluteRgbError += red + green + blue;
        diff.data[p] = Math.min(255, rgbaDifference * 8);
        diff.data[p + 3] = 255;
      }
      fs.writeFileSync(path.join(out, 'diff-' + name), PNG.sync.write(diff));

      const pixels = width * height;
      results.push({
        name,
        changed,
        pixels,
        overEight,
        meanRgbError: Number((absoluteRgbError / (pixels * 3)).toFixed(3)),
      });
      if (i === 0) console.log(type, await geometry());
    }
  }

  fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify(results, null, 2));

  await page.unroute(ownUrl);

  let payload = [];
  let status = 200;
  await page.route(ownUrl, (route) =>
    route.fulfill({ status, json: payload, headers: { 'Access-Control-Allow-Origin': '*' } }),
  );
  await page.reload();
  await page.getByText('A fonte não retornou palavras.').waitFor();
  assert.equal(await page.locator('article').count(), 0);

  payload = [{ word: 'Learn', description: 'Aprender', useCase: 'We learn.' }];
  await page.getByRole('button', { name: 'Tentar novamente' }).click();
  await page.getByRole('heading', { name: 'Learn' }).waitFor();
  assert.equal(await page.locator('section [role="status"]').textContent(), '');
  assert(await page.getByRole('button', { name: 'Ficha anterior' }).isDisabled());
  assert(await page.getByRole('button', { name: 'Próxima ficha' }).isDisabled());

  status = 429;
  await page.getByRole('button', { name: 'Buscar novas palavras' }).click();
  await page.getByText(/Limite de buscas/).waitFor();
  assert.equal(await page.locator('article h2').innerText(), 'Learn');

  let classRequests = 0;
  const classUrl = process.env.TEST_CLASS_ASK_URL || 'https://one1aojr-bff.onrender.com/ask';
  await page.route(classUrl, (route) => {
    classRequests++;

    return route.fulfill({
      json: [{ word: 'Practice', description: 'Praticar', useCase: 'We practice daily.' }],
      headers: { 'Access-Control-Allow-Origin': '*' },
    });
  });

  await page.selectOption('select', 'BFF do professor');
  assert.equal(classRequests, 0);
  assert.equal(await page.locator('article h2').innerText(), 'Learn');
  await page.getByRole('button', { name: 'Buscar novas palavras' }).click();
  await page.getByRole('heading', { name: 'Practice' }).waitFor();
  assert.equal(classRequests, 1);

  const fallback = await page.locator('link[rel="icon"][type="image/x-icon"]').getAttribute('href');
  const icon = await page.request.get(new URL(fallback, page.url()).href);
  assert.equal(icon.status(), 200);
  assert.match(icon.headers()['content-type'], /image\/(x-icon|vnd.microsoft.icon)/);

  await page.locator('link[rel="icon"][type="image/svg+xml"]').evaluate(async (link) => {
    const image = new Image();
    image.src = link.href;
    await image.decode();
  });

  for (const mode of ['light', 'dark']) {
    if (mode === 'dark') await page.getByRole('button', { name: 'Ativar modo escuro' }).click();
    for (const width of [320, 390, 600, 601, 768, 1024, 1025, 1440, 1920]) {
      await page.setViewportSize({ width, height: width === 1920 ? 957 : 844 });
      const layout = await page.locator(`[data-mode="${mode}"]`).evaluate((notebook) => {
        window.scrollTo(0, document.documentElement.scrollHeight);

        return {
          fitsWidth: document.documentElement.scrollWidth <= innerWidth,
          coversBottom: notebook.getBoundingClientRect().bottom >= innerHeight - 1,
          matchesBody:
            getComputedStyle(document.body).backgroundColor ===
            getComputedStyle(notebook).backgroundColor,
        };
      });
      assert.deepEqual(
        layout,
        { fitsWidth: true, coversBottom: true, matchesBody: true },
        `${mode} ${width}px`,
      );
    }
  }

  assert.deepEqual(errors, []);
  console.log('OK: navegação, busca, estados e larguras.', results);
  await browser.close();
  if (results.some((row) => row.changed > 0)) {
    console.error('Diferenças visuais registradas em test-results/.');
    process.exitCode = 1;
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
