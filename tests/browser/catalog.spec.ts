import { test, expect } from '@playwright/test';
for (const route of ['/use-effect','/streaming']) {
  test(`${route}: loading, success, interactions and full reload`, async function ({page,request}) {
    await request.get('http://127.0.0.1:3199/control?mode=success');
    const errors: string[]=[]; page.on('pageerror',(error) => errors.push(error.message));
    const metrics: unknown[]=[];
    page.on('console', async (message) => {
      if (message.type() === 'info' && message.text().startsWith('[React Streaming Lab] catalog ready')) {
        metrics.push(await message.args()[1].jsonValue());
      }
    });
    await page.goto(`${route}?delay=1500`,{waitUntil:'commit'});
    await expect(page.getByRole('status').filter({hasText:'Loading catalog'})).toBeVisible();
    expect(metrics).toHaveLength(0);
    const timing = page.getByRole('status', {name:'Time to catalog ready'});
    await expect(timing).toHaveText('Measuring…');
    await expect(page.getByRole('rowheader',{name:'Mock amber lamp',exact:true})).toBeVisible();
    await expect.poll(() => metrics.length).toBe(1);
    expect(metrics[0]).toEqual({ strategy: route.slice(1), productCount: 3, durationMs: expect.any(Number) });
    const measure = await page.evaluate(() => {
      const entry = performance.getEntriesByName('navigation-to-catalog-ready', 'measure')[0] as PerformanceMeasure;
      return { startTime: entry.startTime, duration: entry.duration, detail: entry.detail,
        markCount: performance.getEntriesByName('catalog-ready', 'mark').length };
    });
    expect(measure.startTime).toBe(0);
    expect(measure.duration).toBeGreaterThanOrEqual(1500);
    expect(measure.detail).toEqual({strategy:route.slice(1),productCount:3});
    expect(measure.markCount).toBe(1);
    const fetchStart = page.getByRole('status', {name:'Fetch start'});
    if (route === '/use-effect') {
      const start = await page.evaluate(() => performance.getEntriesByName('navigation-to-fetch-start','measure')[0].duration);
      await expect(fetchStart).toHaveText(`${start.toFixed(1)} ms after navigation`);
      expect(start).toBeLessThan(measure.duration);
    } else {
      await expect(fetchStart).toHaveText(/\d+\.\d ms after server load entry/);
      await expect(page.getByRole('complementary', {name:'Fetch start measurement'})).toContainText('different clock origin');
    }

    const timingText = `${measure.duration.toFixed(1)} ms`;
    await expect(timing).toHaveText(timingText);
    await page.getByLabel('Search products').fill('AMBER');
    await expect(page.getByRole('rowheader')).toHaveCount(1);
    await page.getByLabel('Search products').fill('');
    await page.getByLabel('Category',{exact:true}).selectOption('Home');
    await expect(page.getByRole('rowheader')).toHaveText(['Mock blue cup']);
    await page.getByLabel('Category',{exact:true}).selectOption('');
    await page.getByRole('button',{name:'Price'}).click();
    await expect(page.getByRole('rowheader')).toHaveText(['Mock blue cup','Mock amber lamp','Mock cedar tray']);
    await page.getByRole('button',{name:'Price'}).click();
    await expect(page.getByRole('rowheader')).toHaveText(['Mock cedar tray','Mock amber lamp','Mock blue cup']);
    await page.getByLabel('Search products').fill('nothing');
    await expect(page.getByRole('status').filter({hasText:'No products match'})).toBeVisible();
    expect(metrics).toHaveLength(1);
    await expect(timing).toHaveText(timingText);
    expect(await page.evaluate(() => performance.getEntriesByName('navigation-to-catalog-ready', 'measure').length)).toBe(1);
    await page.getByRole('link',{name:'Reload this demo'}).click();
    await expect(page.getByRole('rowheader')).toHaveCount(3);
    await expect.poll(() => metrics.length).toBe(2);
    const reloadedDuration = await page.evaluate(() => performance.getEntriesByName('navigation-to-catalog-ready', 'measure')[0].duration);
    await expect(timing).toHaveText(`${reloadedDuration.toFixed(1)} ms`);
    expect(await page.evaluate(() => performance.getEntriesByName('navigation-to-catalog-ready', 'measure').length)).toBe(1);
    await expect(page.getByLabel('Search products')).toHaveValue('');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect(errors).toEqual([]);
  });
  test(`${route}: upstream error without fixture fallback`, async function ({page,request}) {
    await request.get('http://127.0.0.1:3199/control?mode=error');
    await page.goto(`${route}?delay=0`);
    await expect(page.getByRole('alert').filter({hasText:'We couldn’t load the catalog'})).toContainText('We couldn’t load the catalog');
    await expect(page.getByRole('rowheader')).toHaveCount(0);
    await expect(page.getByRole('status', {name:'Time to catalog ready'})).toHaveText('Unavailable');
    expect(await page.evaluate(() => performance.getEntriesByName('navigation-to-catalog-ready', 'measure').length)).toBe(0);
    await request.get('http://127.0.0.1:3199/control?mode=success');
  });
}
test('useEffect does not fetch until JavaScript runs', async function ({browser,request}) {
  await request.get('http://127.0.0.1:3199/control?mode=success');
  const context = await browser.newContext({javaScriptEnabled:false});
  const page = await context.newPage();
  await page.goto('/use-effect?delay=0');
  await expect(page.getByText('Loading catalog… The shell is ready; the data is on its way.')).toBeVisible();
  expect(await (await request.get('http://127.0.0.1:3199/count')).text()).toBe('0');
  await context.close();
});
test('settings, full strategy navigation and fixture pagination', async function ({page}) {
  await page.goto('/?delay=9999&source=fixture');
  await expect(page.getByLabel('API delay (0–5000 ms)')).toHaveValue('5000');
  await page.getByLabel('API delay (0–5000 ms)').fill('0');
  await page.getByRole('button',{name:'Apply settings'}).click();
  await page.getByRole('link',{name:/Open streaming demo/}).click();
  await expect(page.getByRole('rowheader')).toHaveCount(8);
  await page.getByRole('button',{name:'Next',exact:true}).click();
  await expect(page.getByRole('status').filter({hasText:'Page 2 of 3'})).toBeVisible();
  await page.getByRole('link',{name:'useEffect Client fetch'}).click();
  await expect(page).toHaveURL(/use-effect\?delay=0&source=fixture/);
  await expect(page.getByRole('rowheader')).toHaveCount(8);
});

for (const route of ['/use-effect','/streaming']) {
  test(`${route}: optional dashboard charts, local insights and preserved settings`, async function ({page,request}) {
    await request.get('http://127.0.0.1:3199/control?mode=success');
    const errors: string[]=[]; page.on('pageerror',(error) => errors.push(error.message));
    await page.goto(`${route}?delay=1500&view=dashboard`,{waitUntil:'commit'});
    await expect(page.getByRole('status').filter({hasText:'Loading catalog'})).toBeVisible();
    const insights = page.getByRole('region',{name:'Catalog insights'});
    await expect(insights.getByRole('figure',{name:'Category distribution chart'}).locator('svg')).toBeVisible();
    await expect(insights.getByRole('figure',{name:'Price and stock chart'}).locator('svg')).toBeVisible();
    await expect(page.getByRole('status',{name:'Fetch start'})).toContainText(route === '/streaming' ? 'server load entry' : 'after navigation');
    await page.getByLabel('Insights category',{exact:true}).selectOption('Home');
    await page.getByLabel('Category chart metric',{exact:true}).selectOption('stock');
    await expect(insights.getByText('Stock by category',{exact:true})).toBeVisible();
    await insights.getByText('View chart data as a table',{exact:true}).click();
    await expect(insights.getByRole('table',{name:'Chart data'}).getByRole('rowheader')).toHaveText(['Mock blue cup']);
    // Insight filters have no effect on the shared catalog and issue no new requests.
    await expect(page.getByRole('table',{name:'Products. Select a column heading to change sorting.'}).getByRole('rowheader')).toHaveCount(3);
    expect(await (await request.get('http://127.0.0.1:3199/count')).text()).toBe('1');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect(errors).toEqual([]);
    await page.getByRole('link',{name:route === '/streaming' ? 'useEffect Client fetch' : 'Suspense Server streaming'}).click();
    await expect(page).toHaveURL(/delay=1500&source=dummyjson&view=dashboard/);
    await expect(page.getByRole('heading',{name:'Catalog insights',exact:true})).toBeVisible();
    await page.getByRole('navigation',{name:'Interface mode'}).getByRole('link',{name:'Light catalog',exact:true}).click();
    await expect(page.getByRole('heading',{name:'Catalog insights',exact:true})).toHaveCount(0);
    await expect(page.getByRole('rowheader')).toHaveCount(3);
  });
  test(`${route}: dashboard errors do not display fabricated insights`, async function ({page,request}) {
    await request.get('http://127.0.0.1:3199/control?mode=error');
    await page.goto(`${route}?delay=0&view=dashboard`);
    await expect(page.getByRole('alert').filter({hasText:'We couldn’t load the catalog'})).toBeVisible();
    await expect(page.getByRole('status',{name:'Time to catalog ready'})).toHaveText('Unavailable');
    await expect(page.getByText('Insights are unavailable because the catalog request failed.')).toBeVisible();
    await expect(page.getByRole('figure')).toHaveCount(0);
    await request.get('http://127.0.0.1:3199/control?mode=success');
  });
}

test('dashboard selection from the setup page', async function ({page}) {
  await page.goto('/?delay=0&source=fixture');
  await page.getByLabel('Interface',{exact:true}).selectOption('dashboard');
  await page.getByRole('button',{name:'Apply settings'}).click();
  await page.getByRole('link',{name:/Open streaming demo/}).click();
  await expect(page).toHaveURL(/view=dashboard/);
  await expect(page.getByRole('figure',{name:'Category distribution chart'}).locator('svg')).toBeVisible();
});

test('2500ms streaming delay is included in total readiness, not fetch initiation', async function ({page}) {
  await page.goto('/streaming?delay=2500&source=fixture&view=dashboard',{waitUntil:'commit'});
  const initiation = page.getByRole('complementary',{name:'Fetch start measurement'});
  await expect(initiation).toContainText('This is the start time, not the load duration.');
  await expect(initiation).toContainText('2500 ms simulated data wait happens after this event.');
  await expect(page.getByRole('status',{name:'Fetch start'})).toHaveText(/ms after server load entry/);
  await expect(page.getByRole('status',{name:'Time to catalog ready'})).toHaveText('Measuring…');
  const total = page.getByRole('complementary',{name:'Catalog readiness measurement'});
  await expect(total).toContainText('Catalog ready · total elapsed time');
  await expect(total.getByRole('status',{name:'Time to catalog ready'})).toContainText('ms');
  const entry = await page.evaluate(() => performance.getEntriesByName('navigation-to-catalog-ready','measure')[0].duration);
  expect(entry).toBeGreaterThanOrEqual(2500);
  await expect(total.getByRole('status',{name:'Time to catalog ready'})).toHaveText(`${entry.toFixed(1)} ms`);
});
