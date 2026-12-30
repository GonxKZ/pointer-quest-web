import { test } from '@playwright/test';
import { drawnIn, open, prepare, rest, save, say } from './tools';

test.beforeEach(({ page }) => prepare(page));

// npm start, with React.StrictMode and its warnings
for (const lesson of [1, 2, 14, 38, 52, 75, 98, 110, 117, '3d'] as const)
  for (const motion of ['no-preference', 'reduce'] as const)
    test(`DEV ${lesson} ${motion}`, async ({ page }) => {
      const messages = new Set<string>();
      page.on('console', (message) => {
        if (/error|warning/.test(message.type()))
          messages.add(`${message.type()}: ${message.text().replace(/\s+/g, ' ').slice(0, 400)}`);
      });
      page.on('pageerror', (error) => messages.add(`pageerror: ${error.message.slice(0, 300)}`));
      const canvas = await open(page, lesson, motion);
      if (motion === 'reduce') await rest(page);
      else say(`DEV ${lesson}: ${await drawnIn(page, 1_000)} frames in a second`);
      save(`dev-${lesson}-${motion}`, await canvas.screenshot());
      await page.evaluate(() => {
        window.history.pushState({}, '', '/lessons');
        window.dispatchEvent(new PopStateEvent('popstate'));
      });
      await page.waitForTimeout(1_500);
      for (const message of messages) say(`DEV ${lesson} ${motion}: ${message}`);
    });
