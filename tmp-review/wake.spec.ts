import { expect, test } from '@playwright/test';
import { drawn, open, prepare, rest } from './tools';

test.beforeEach(({ page }) => prepare(page));

// The test that the review asks for: nothing in the branch checks that a scene at rest comes out of it
test('a still scene is drawn again when the lesson changes and when somebody touches it', async ({ page }) => {
  const canvas = await open(page, 2, 'reduce');
  await rest(page);
  const before = await canvas.screenshot();
  await page.getByRole('button', { name: 'p = &x' }).click();
  await rest(page);
  expect(await canvas.screenshot()).not.toEqual(before);

  const frames = await drawn(page);
  await canvas.hover();
  await expect.poll(() => drawn(page), { timeout: 10_000 }).toBeGreaterThan(frames);
});

test('a still scene keeps its place', async ({ page }) => {
  const canvas = await open(page, 113, 'reduce');
  await rest(page);
  const before = await canvas.screenshot();
  await canvas.hover();
  await page.mouse.move(0, 0);
  await rest(page);
  expect(await canvas.screenshot()).toEqual(before);
});

test('a drag that leaves the scene still turns it', async ({ page }) => {
  const canvas = await open(page, 38, 'reduce');
  await rest(page);
  const box = (await canvas.boundingBox())!;
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + 60, y);
  await page.mouse.down();
  await page.mouse.move(box.x - 20, y);
  await page.waitForTimeout(3_500);
  const frames = await drawn(page);
  await page.mouse.move(box.x - 60, y - 60, { steps: 10 });
  await expect.poll(() => drawn(page), { timeout: 5_000 }).toBeGreaterThan(frames);
});
