import { test, expect } from '@playwright/test';
import { readFileSync, readdirSync } from 'node:fs';

// Identify the built vendor code by its package name, not a hard-coded asset hash.
const chartFiles = readdirSync('.next/static/chunks').filter((name) => name.endsWith('.js') && readFileSync(`.next/static/chunks/${name}`,'utf8').includes('recharts'));
for (const route of ['/use-effect','/streaming']) {
  test(`${route}: the chart library is delivered only in dashboard mode`, async function ({browser}, testInfo) {
    expect(chartFiles.length).toBeGreaterThan(0);
    const observations: unknown[]=[];
    for (const view of ['catalog','dashboard']) {
      const context = await browser.newContext();
      const page = await context.newPage();
      await page.goto(`${route}?delay=0&source=fixture&view=${view}`);
      await expect(page.getByRole('status',{name:'Time to catalog ready'})).toContainText('ms');
      if (view === 'dashboard') await expect(page.getByRole('figure',{name:'Category distribution chart'}).locator('svg')).toBeVisible();
      const scripts = await page.evaluate(() => performance.getEntriesByType('resource').filter((entry) => new URL(entry.name).pathname.endsWith('.js')).map((entry) => ({file:new URL(entry.name).pathname.split('/').pop(),bytes:(entry as PerformanceResourceTiming).decodedBodySize})));
      for (const file of chartFiles) expect(scripts.some((script) => script.file === file)).toBe(view === 'dashboard');
      observations.push({route,view,decodedJavaScriptBytes:scripts.reduce((sum,script) => sum+script.bytes,0),chartFiles});
      await context.close();
    }
    console.log(JSON.stringify(observations));
    await testInfo.attach('javascript-delivery.json',{body:JSON.stringify(observations,null,2),contentType:'application/json'});
  });
}

test('dashboard useEffect waits for JavaScript, and streaming starts on the server', async function ({browser,request}) {
  for (const route of ['/use-effect','/streaming']) {
    await request.get('http://127.0.0.1:3199/control?mode=success');
    const context = await browser.newContext({javaScriptEnabled:false});
    const page = await context.newPage();
    await page.goto(`${route}?delay=0&view=dashboard`);
    const count = await (await request.get('http://127.0.0.1:3199/count')).text();
    expect(count).toBe(route === '/streaming' ? '1' : '0');
    await expect(page.getByRole('status',{name:'Fetch start'})).toHaveText(route === '/streaming' ? /\d+\.\d ms after server load entry/ : 'Waiting for browser mount…');
    await context.close();
  }
});
