import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

/** Exported by the first version, which unmarked lesson 2 because it was repeated and failed. */
const fixture = 'e2e/fixtures/progress-first-version.json';
const first = JSON.parse(readFileSync(fixture, 'utf8'));

const headings = {
  '/progress': 'Your progress',
  '/achievements': 'Achievements',
  '/analytics': 'Analytics',
  '/data': 'Your data',
};
const paths = Object.keys(headings) as (keyof typeof headings)[];

/** Leaves the storage as another visit would have left it. */
async function leaveStored(page: Page, entries: Record<string, unknown>) {
  await page.goto('/robots.txt');
  await page.evaluate(
    (all) => all.forEach(([key, value]) => localStorage.setItem(key, value)),
    Object.entries(entries).map(([key, value]) => [key, JSON.stringify(value)] as const),
  );
}

const leaveFirstVersion = (page: Page, { profile, progress, sessions } = first) =>
  leaveStored(page, {
    'pq-student-profile': profile,
    'pq-lesson-progress': progress,
    'pq-study-sessions': sessions,
  });

const stored = (page: Page) => page.evaluate(() => ({ ...localStorage }));

/** To another page of the application without loading it again. */
const goWithoutLoading = (page: Page, path: string) =>
  page.evaluate((to) => {
    window.history.pushState(null, '', to);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }, path);

const row = (page: Page, name: string) =>
  page.getByRole('row').filter({ has: page.getByRole('rowheader', { name, exact: true }) });

// By its name: the closed accessibility panel is also in the page as a dialog
const deleteDialog = (page: Page) => page.getByRole('dialog', { name: 'Delete all your data?' });

for (const path of paths)
  test(`${path} opens and says that nothing is saved when the browser forbids it`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', ({ message }) => errors.push(message));
    await page.addInitScript(() =>
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new DOMException('Access is denied for this document.', 'SecurityError');
        },
      }),
    );
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1, name: headings[path] })).toBeVisible();
    await expect(page.getByRole('alert')).toContainText('Your progress is not being saved');
    expect(errors).toEqual([]);
  });

test('a file is imported with the keyboard, and the name in it is only a text', async ({
  page,
}) => {
  await page.goto('/data');
  await page.getByRole('button', { name: 'Download my progress' }).focus();
  await page.keyboard.press('Tab');
  await expect(page.locator('#import-file')).toBeFocused();
  const chooser = page.waitForEvent('filechooser');
  await page.keyboard.press('Space');
  await (await chooser).setFiles(fixture);
  await expect(page.getByText('9 completed lessons have been imported.')).toBeVisible();

  for (const path of paths) {
    await page.goto(path);
    await expect(page.getByRole('main').getByText('<img src=x>')).toBeVisible();
    await expect(page.getByRole('main').locator('img')).toHaveCount(0);
  }
  await page.goto('/progress');
  await expect(page.getByText('9 of 120 lessons completed')).toBeVisible();
  await expect(row(page, 'Lesson 40').getByRole('cell').first()).toHaveText('85');
});

test('exporting, deleting and importing gives back the same without reloading', async ({
  page,
}) => {
  await page.goto('/data');
  await page.locator('#import-file').setInputFiles(fixture);
  await expect(page.getByText('9 completed lessons have been imported.')).toBeVisible();
  await page.getByRole('button', { name: 'Make a backup' }).click();
  await expect(page.getByText('The backup has been made.')).toBeVisible();
  const before = await stored(page);

  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download my progress' }).click();
  const file = await (await download).path();

  await page.getByRole('button', { name: 'Delete everything…' }).click();
  await deleteDialog(page).getByRole('button', { name: 'Delete everything' }).click();
  await expect(page.getByText('Everything has been deleted.')).toBeVisible();
  // The settings of the page are not about the student
  const left = Object.keys(await stored(page)).filter((key) => !/theme|accessibility/.test(key));
  expect(left).toEqual([]);

  await page.locator('#import-file').setInputFiles(file);
  await expect(page.getByText('9 completed lessons have been imported.')).toBeVisible();
  expect((await stored(page))['pq-progress']).toBe(before['pq-progress']);

  await goWithoutLoading(page, '/progress');
  await expect(page.getByText('9 of 120 lessons completed')).toBeVisible();
});

test('what is imported in one tab reaches the other, and closing the other loses nothing', async ({
  context,
}) => {
  const older = await context.newPage();
  await older.goto('/progress');
  await expect(older.getByText('0 of 120 lessons completed')).toBeVisible();

  const newer = await context.newPage();
  await newer.goto('/data');
  await newer.locator('#import-file').setInputFiles(fixture);
  await expect(newer.getByText('9 completed lessons have been imported.')).toBeVisible();
  await expect(older.getByText('9 of 120 lessons completed')).toBeVisible();

  await older.close({ runBeforeUnload: true });
  await newer.goto('/progress');
  await expect(newer.getByText('9 of 120 lessons completed')).toBeVisible();
});

test('a damaged lesson takes no other away, and it can be downloaded', async ({ page }) => {
  const [one, two, three, four, five] = first.progress;
  const damaged = { ...three, score: 'a hundred' };
  await leaveFirstVersion(page, { ...first, progress: [one, two, damaged, four, five] });
  await page.goto('/progress');
  await expect(page.getByText('4 of 120 lessons completed')).toBeVisible();

  await goWithoutLoading(page, '/data');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download what could not be read' }).click();
  expect(readFileSync(await (await download).path(), 'utf8')).toContain('"a hundred"');
});

test('with no room left, importing says so and the page goes on working', async ({ page }) => {
  await page.goto('/data');
  await page.evaluate(() => {
    let size = 5_000_000;
    for (let i = 0; size >= 1; i += 1)
      try {
        localStorage.setItem(`other-${i}`, 'x'.repeat(size));
      } catch {
        size = Math.floor(size / 2);
      }
  });
  await page.locator('#import-file').setInputFiles(fixture);
  await expect(page.getByText(/was not imported: there is no room left/)).toBeVisible();

  await goWithoutLoading(page, '/achievements');
  await page.getByRole('button', { name: 'Still to achieve' }).click();
  await expect(page.getByText('15 achievements')).toBeVisible();
});

test('the dialog keeps the focus, Escape closes it and the focus goes back', async ({ page }) => {
  await page.goto('/data');
  const button = page.getByRole('button', { name: 'Delete everything…' });
  await button.focus();
  await page.keyboard.press('Enter');
  const dialog = deleteDialog(page);
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('button', { name: 'Delete everything' })).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(button).toBeFocused();
});

test('nothing sticks out at 320 pixels', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.clock.setFixedTime('2026-01-15T12:00:00');
  await leaveFirstVersion(page, {
    ...first,
    profile: {
      ...first.profile,
      name: 'Name'.repeat(40),
      email: `${'long'.repeat(20)}@example.com`,
    },
  });

  const sticksOut = () =>
    page
      .getByRole('main')
      .evaluate((main) =>
        [main, ...main.querySelectorAll('*')]
          .filter((element) => element.getBoundingClientRect().right > 320.5)
          .map((element) => element.outerHTML.slice(0, 120)),
      );
  /** The words of the tables that go on in the next line. */
  const cutWords = () =>
    page.getByRole('main').evaluate((main) =>
      [...main.querySelectorAll('th, td')].flatMap((cell) => {
        const words = [];
        const range = document.createRange();
        const texts = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
        for (let text = texts.nextNode(); text; text = texts.nextNode())
          for (const { 0: word, index = 0 } of (text.textContent ?? '').matchAll(/\S+/g)) {
            range.setStart(text, index);
            range.setEnd(text, index + word.length);
            if (range.getClientRects().length > 1) words.push(word);
          }
        return words;
      }),
    );
  for (const path of paths) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1, name: headings[path] })).toBeVisible();
    expect.soft(await sticksOut(), path).toEqual([]);
    expect.soft(await cutWords(), path).toEqual([]);
  }
  await page.getByRole('button', { name: 'Delete everything…' }).click();
  await expect(deleteDialog(page)).toBeVisible();
  expect(await sticksOut()).toEqual([]);
  await page.goto('/analytics');
  await page.getByText('The same numbers in a table').click();
  await expect(page.getByRole('table')).toHaveCount(2);
  expect(await sticksOut()).toEqual([]);
  expect(await cutWords()).toEqual([]);
});

test('the four pages have the same width, whatever they say', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const widths: Array<number | undefined> = [];
  for (const path of paths) {
    await page.goto(path);
    const title = page.getByRole('heading', { level: 1, name: headings[path] });
    widths.push((await title.boundingBox())?.width);
  }
  expect(widths).toEqual([1024, 1024, 1024, 1024]);
});

test('two visits to /analytics with the same data show the same', async ({ page }) => {
  await page.clock.setFixedTime('2026-01-15T12:00:00');
  await leaveFirstVersion(page);
  const visit = async () => {
    await page.goto('/analytics');
    await expect(page.getByRole('img', { name: /^Average score/ })).toBeVisible();
    return page.getByRole('main').innerHTML();
  };
  expect(await visit()).toBe(await visit());
});
