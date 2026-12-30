import { mkdirSync } from 'fs';
import { test } from '@playwright/test';
import { drawnIn, prepare, say } from './tools';

/** One picture of each scene, to look at them side by side. WHICH says of which build and with which motion. */
const which = process.env.WHICH ?? 'moving';
const reduced = which === 'still';

test.beforeEach(({ page }) => prepare(page));

for (let lesson = 1; lesson <= 120; lesson++) {
  if (lesson === 37) continue;
  test(`SHEET ${which} ${lesson}`, async ({ page }) => {
    const messages: string[] = [];
    page.on('console', (message) => {
      if (/error|warning/.test(message.type())) messages.push(`${message.type()}: ${message.text().slice(0, 220)}`);
    });
    page.on('pageerror', (error) => messages.push(`pageerror: ${error.message.slice(0, 220)}`));
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: reduced ? 'reduce' : 'no-preference' });
    await page.goto(`/lessons/${lesson}`);
    const canvas = page.locator('main canvas').first();
    try {
      await canvas.waitFor({ timeout: 40_000 });
      await canvas.scrollIntoViewIfNeeded({ timeout: 10_000 });
      await page.waitForTimeout(reduced ? 6_000 : 4_000);
      if (reduced) say(`REST ${lesson}: ${await drawnIn(page, 1_500)} frames`);
      mkdirSync('tmp-review/pictures', { recursive: true });
      const name = `${String(lesson).padStart(3, '0')}-${which}`;
      await canvas.screenshot({ path: `tmp-review/pictures/${name}.jpg`, type: 'jpeg', quality: 75, timeout: 60_000 });
      const box = await canvas.boundingBox();
      say(`SIZE ${which} ${lesson}: ${Math.round(box?.width ?? 0)}x${Math.round(box?.height ?? 0)}`);
    } catch (error) {
      say(`SHEET ${which} ${lesson}: no picture, ${String(error).split('\n')[0].slice(0, 160)}`);
    }
    for (const message of new Set(messages)) say(`CONSOLE ${which} ${lesson}: ${message.replace(/\s+/g, ' ')}`);
  });
}
