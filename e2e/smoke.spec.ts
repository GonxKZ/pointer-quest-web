import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { pages } from './support/pages';

/** Problems older than these tests. Each one goes away with the branch that fixes it. */
const known: { page: string; text: RegExp; branch: string }[] = [
  { page: '/3d', text: /\/fonts\/FiraCode-Regular\.woff/, branch: 'fix/shared-lesson-canvas' },
];

/** Collects everything the browser complains about from now on. */
function watch(page: Page): string[] {
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(`${message.text()} ${message.location().url}`);
  });
  page.on('response', (response) => {
    if (response.status() >= 400) problems.push(`${response.status()} ${response.url()}`);
  });
  return problems;
}

for (const path of [...pages, '/lessons/12', '/lessons/60']) {
  test(`${path} opens without errors`, async ({ page }) => {
    const problems = watch(page);
    await page.goto(path);
    // The text of a 3D scene keeps a request open, so with one the network never goes quiet
    await Promise.race([page.waitForLoadState('networkidle'), page.waitForTimeout(10_000)]);
    // Not before: a lesson shows up and hides again while its scene loads. Without its font, /3d never ends loading
    if (path !== '/3d')
      await expect(page.getByRole('main').getByRole('heading').first()).toBeVisible();

    const textOutsideTheApp = await page.evaluate(() =>
      [...document.body.childNodes]
        .filter((node) => node.nodeType === Node.TEXT_NODE)
        .map((node) => node.textContent?.trim())
        .filter(Boolean),
    );
    expect.soft(textOutsideTheApp).toEqual([]);

    const isKnown = (problem: string) =>
      known.some((entry) => entry.page === path && entry.text.test(problem));
    expect(problems.filter((problem) => !isKnown(problem))).toEqual([]);
  });
}

// When the router changes the page in a transition, React waits for the old one to stop repainting.
// Before #13, the panel of lesson 61 never stops
test('the menu leaves a lesson', async ({ page }) => {
  await page.goto('/lessons/61');
  await expect(page.getByRole('heading', { name: 'Strict Aliasing Rules' })).toBeVisible();
  await page.getByRole('link', { name: 'Pointer Quest' }).click();
  await expect(page.getByRole('heading', { name: 'Pointer Quest' })).toBeVisible();
});

test('a page whose code takes long to arrive says that it is loading', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Pointer Quest' })).toBeVisible();
  // The server never answers
  await page.route('**/assets/ProgressDashboard-*.js', () => {});
  await page.getByRole('link', { name: 'Progress' }).click();
  await expect(page.getByText('Loading progress dashboard...')).toBeVisible();
});

test('the theme follows the system until somebody chooses one, which stays after a reload', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await expect(page.locator('body')).toHaveClass(/pq-theme-light/);
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('body')).toHaveClass(/pq-theme-dark/);

  await page.getByRole('button', { name: /^Current theme/ }).click();
  await expect(page.locator('body')).toHaveClass(/pq-theme-light/);

  await page.emulateMedia({ colorScheme: 'light' });
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('body')).toHaveClass(/pq-theme-light/);

  await page.reload();
  await expect(page.getByRole('main').getByRole('heading').first()).toBeVisible();
  await expect(page.locator('body')).toHaveClass(/pq-theme-light/);
});

for (const stored of ['null', '{}', 'light']) {
  test(`the application opens when the stored theme preference is ${stored}`, async ({ page }) => {
    await page.addInitScript(
      (value) => localStorage.setItem('pq-theme-preferences', value),
      stored,
    );
    await page.goto('/');
    await expect(page.getByRole('main').getByRole('heading').first()).toBeVisible();
  });
}

for (const [format, wholeFile] of [
  ['PNG', /^\x89PNG.*IEND.{4}$/s],
  ['PDF', /^%PDF-.*%%EOF\s*$/s],
] as const) {
  test(`the report of a step downloads as a ${format} file`, async ({ page }) => {
    await page.goto('/lessons/1');
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: `Exportar ${format}` }).click();
    const file = readFileSync(await (await download).path(), 'latin1');
    expect(wholeFile.test(file), `${file.length} bytes`).toBe(true);
  });
}
