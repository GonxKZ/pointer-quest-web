import { test, type Page } from '@playwright/test';
import { drawnIn, open, prepare, rest, say } from './tools';

test.beforeEach(({ page }) => prepare(page));

const build = process.env.BUILD ?? '';

const changes: Record<string, (page: Page) => Promise<unknown>> = {
  'the theme button': (page) => page.getByRole('button', { name: /^Current theme/ }).click(),
  'the accessibility panel': (page) => page.locator('button', { hasText: '♿' }).first().click(),
  'an element added to the page': (page) =>
    page.evaluate(() => document.body.append(document.createElement('div'))),
  'the panel of the steps': (page) =>
    page.locator('main button', { hasText: '→' }).first().click(),
  'only a scroll': (page) => page.mouse.wheel(0, 60),
};

for (const lesson of [98, 100, 103, 109, 14, 113])
  for (const change in changes)
    test(`CONTEXT ${lesson}: ${change}`, async ({ page }) => {
      await open(page, lesson, 'reduce');
      await rest(page);
      try {
        await changes[change](page);
      } catch (error) {
        say(`CONTEXT ${build} ${lesson}, ${change}: ${String(error).split('\n')[0].slice(0, 120)}`);
        return;
      }
      await page.mouse.move(5, 5);
      await page.waitForTimeout(8_000);
      const soon = await drawnIn(page, 5_000);
      await page.waitForTimeout(15_000);
      const later = await drawnIn(page, 5_000);
      say(`CONTEXT ${build} ${lesson}, ${change}: ${soon} frames in five seconds after eight, ${later} after twenty-eight`);
    });
