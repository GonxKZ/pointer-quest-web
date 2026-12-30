import { expect, test, type Page } from '@playwright/test';
import { pages } from './support/pages';

test.use({ serviceWorkers: 'allow' });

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
