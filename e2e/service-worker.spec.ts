import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { expect, test as base, type Page } from '@playwright/test';
import { pages } from './support/pages';

/** The last version with an offline mode, reduced to how it registered its worker and when it reloaded itself. */
const oldPage = `<!DOCTYPE html>
<title>Old version</title>
<h1>Old version</h1>
<script>
  navigator.serviceWorker
    .register('/sw.js', { scope: '/', updateViaCache: 'none' })
    .then((registration) => {
      registration.addEventListener('updatefound', () => {
        const worker = registration.installing;
        worker.addEventListener('statechange', () => {
          if (worker.state === 'activated' && !navigator.serviceWorker.controller) location.reload();
        });
      });
      return registration.update();
    });
</script>
`;

const test = base.extend<{ publish: (folder: string) => Promise<string> }>({
  // Each folder takes the place of the one before at the same address, as in a deployment
  publish: async ({ baseURL }, provide, { parallelIndex }) => {
    const port = Number(new URL(String(baseURL)).port) + 1 + parallelIndex;
    let stop = async () => {};
    await provide(async (folder) => {
      await stop();
      const server = spawn(process.execPath, ['e2e/support/serve.mjs', folder, String(port)], {
        stdio: 'inherit',
      });
      const exit = once(server, 'exit');
      stop = async () => {
        server.kill();
        await exit;
      };
      await expect(async () => {
        expect((await fetch(`http://127.0.0.1:${port}`)).ok).toBe(true);
      }).toPass({ timeout: 30_000 });
      return `http://127.0.0.2:${port}`;
    });
    await stop();
  },
});

test.use({
  serviceWorkers: 'allow',
  // The old worker did nothing on localhost or 127.0.0.1, so the browser gives the server another name
  launchOptions: { args: ['--host-resolver-rules=MAP 127.0.0.2 127.0.0.1'] },
});

/** What the site has left in the browser. */
const leftovers = (page: Page) =>
  page.evaluate(async () => ({
    workers: (await navigator.serviceWorker.getRegistrations()).length,
    caches: await caches.keys(),
  }));

/** Counts how many times a tab asks for a page. "framenavigated" also counts what the router does without asking. */
function countPages(tab: Page): () => number {
  let asked = 0;
  tab.on('request', (request) => {
    if (request.isNavigationRequest()) asked += 1;
  });
  return () => asked;
}

for (const path of ['/', '/lessons/1', '/lessons/1#main-content']) {
  test(`${path} opens the new version in a browser that has the old one`, async ({
    context,
    page,
    publish,
  }, testInfo) => {
    const old = testInfo.outputPath('old');
    mkdirSync(old, { recursive: true });
    writeFileSync(`${old}/index.html`, oldPage);
    copyFileSync('e2e/fixtures/old-service-worker.js', `${old}/sw.js`);

    await page.goto(`${await publish(old)}/lessons/1`);
    await page.waitForFunction(() => navigator.serviceWorker.controller);
    await page.evaluate(async () => {
      await caches.open('another-application');
    });
    expect(await leftovers(page)).toEqual({
      workers: 1,
      caches: ['pointer-quest-v1.0.1', 'another-application'],
    });

    const address = await publish('build');
    const visit = await context.newPage();
    const asked = countPages(visit);
    await visit.goto(`${address}${path}`, { waitUntil: 'commit' });

    // The tab that was already open has to change too
    for (const tab of [visit, page]) {
      await expect(tab.getByRole('main').getByRole('heading').first()).toBeVisible();
      await expect(async () => {
        expect(await leftovers(tab)).toEqual({ workers: 0, caches: ['another-application'] });
      }).toPass({ timeout: 30_000 });
    }

    // The visit and one reload. In a loop, the third would come in this time
    await expect.poll(asked).toBe(2);
    await visit.waitForTimeout(3_000);
    expect(asked()).toBe(2);

    // Each tab stays where it was, without the fragment. With it, Firefox and WebKit would keep the old
    // version. Chromium loads the page anyway, so in this test only the address can tell
    expect(visit.url()).toBe(address + path.split('#')[0]);
    expect(page.url()).toBe(`${address}/lessons/1`);
  });
}

test('the first visit asks for the page once and leaves nothing in the browser', async ({
  page,
}) => {
  const asked = countPages(page);
  await page.goto('/');
  await expect(page.getByRole('main').getByRole('heading').first()).toBeVisible();
  await page.waitForTimeout(3_000);
  expect(asked()).toBe(1);
  expect(await leftovers(page)).toEqual({ workers: 0, caches: [] });
});

test('no page offers to install the application', async ({ page }) => {
  const notices: string[] = [];
  page.on('console', (message) => {
    if (message.text().includes('[PWA]')) notices.push(message.text());
  });
  for (const path of pages) {
    await page.goto(path);
    // A browser sends this event before its own offer, and a page that has another one cancels it
    const free = await page.evaluate(() =>
      window.dispatchEvent(new Event('beforeinstallprompt', { cancelable: true })),
    );
    expect.soft(free, `${path} cancels the offer of the browser`).toBe(true);
  }
  expect(notices).toEqual([]);
});
