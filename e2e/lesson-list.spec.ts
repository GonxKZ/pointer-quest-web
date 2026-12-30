import { expect, test, type Page } from '@playwright/test';
import axe, { type AxeResults } from 'axe-core';

const main = (page: Page) => page.getByRole('main');
const cards = (page: Page) => main(page).getByRole('list', { name: 'Lessons' }).locator('> li');
const theoryButton = (page: Page, lesson: number) =>
  page.getByRole('button', { name: new RegExp(`^Theory and exercises ${lesson} `) });

/** Opens the introduction and the theory of a lesson, and waits for their code. */
async function openTexts(page: Page, lesson: number) {
  await page.getByRole('button', { name: 'Read the introduction' }).click();
  await expect(main(page).locator('pre').first()).toBeVisible();
  await theoryButton(page, lesson).click();
  await expect(cards(page).locator('pre').first()).toBeVisible();
}

test('lesson 5 is reached and opened with the keyboard alone', async ({ page }) => {
  await page.goto('/lessons');
  await expect(main(page).getByRole('link')).toHaveCount(120);

  let address: string | null = null;
  for (let presses = 0; presses < 60 && address !== '/lessons/5'; presses += 1) {
    await page.keyboard.press('Tab');
    address = await page.locator(':focus').getAttribute('href');
  }
  expect(address).toBe('/lessons/5');

  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/lessons\/5$/);
  await expect(main(page).getByRole('heading').first()).toBeVisible();
});

test('the search box keeps what is typed, also in the middle of a word', async ({ page }) => {
  await page.goto('/lessons');
  const box = page.getByRole('searchbox');
  await box.pressSequentially('punto');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.type('er');
  await expect(box).toHaveValue('puntero');
  await expect(page).toHaveURL(/\?q=puntero$/);
});

test('the search is still there when you come back from a lesson', async ({ page }) => {
  await page.goto('/lessons');
  await page.getByRole('searchbox').fill('weak');
  await expect(main(page).getByRole('status')).toHaveText(/^Showing \d+ of 120 lessons\.$/);
  const found = await cards(page).count();
  expect(found).toBeLessThan(120);

  await page.getByRole('link', { name: /^16 / }).click();
  await expect(page).toHaveURL(/\/lessons\/16$/);
  await page.goBack();
  await expect(page.getByRole('searchbox')).toHaveValue('weak');
  await expect(cards(page)).toHaveCount(found);
});

test('the theory of a lesson is not downloaded until somebody opens it', async ({ page }) => {
  let scripts = 0;
  page.on('request', (request) => {
    if (request.resourceType() === 'script') scripts += 1;
  });
  await page.goto('/lessons');
  await expect(cards(page)).toHaveCount(120);
  await page.waitForLoadState('networkidle');

  scripts = 0;
  await theoryButton(page, 3).click();
  await expect(cards(page).locator('pre').first()).toBeVisible();
  expect(scripts).toBe(1);
});

for (const width of [320, 375, 768, 1280]) {
  test(`at ${width} pixels nothing sticks out of the page`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/lessons');
    await expect(cards(page)).toHaveCount(120);
    const columns = await cards(page).evaluateAll(
      (items) => new Set(items.map((item) => item.getBoundingClientRect().left)).size,
    );
    expect(columns).toBeGreaterThan(width === 1280 ? 1 : 0);

    // Beside a title of several lines, the number had the width of one digit
    const broken = await cards(page)
      .locator('h3 span:first-child')
      .evaluateAll((numbers) =>
        numbers
          .filter((number) => {
            const digits = document.createRange();
            digits.selectNodeContents(number);
            return digits.getClientRects().length !== 1;
          })
          .map((number) => number.textContent),
      );
    expect(broken).toEqual([]);

    await openTexts(page, 5);
    const sticksOut = await main(page).evaluate(
      (element) => element.scrollWidth - element.clientWidth,
    );
    expect(sticksOut).toBe(0);
  });
}

for (const colorScheme of ['dark', 'light'] as const) {
  test(`axe finds nothing wrong in the list with the ${colorScheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('/lessons');
    await openTexts(page, 1);

    await page.evaluate(axe.source);
    // What is inside <main> is the list. The element itself belongs to the frame of every page
    const { violations } = await page.evaluate<AxeResults>("axe.run('main > *')");
    expect(
      violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ html }) => html).join('\n')}`),
    ).toEqual([]);
  });
}
