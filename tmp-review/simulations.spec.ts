import { test } from '@playwright/test';
import { different, drawnIn, open, prepare, say } from './tools';

test.beforeEach(({ page }) => prepare(page));

// What a simulation does after its button, with the scene in view, with less motion and without it
for (const lesson of [73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 97, 106, 107])
  test(`SIMULATED ${lesson}`, async ({ page }) => {
    for (const motion of ['no-preference', 'reduce'] as const) {
      const canvas = await open(page, lesson, motion);
      await page.waitForTimeout(4_000);
      const still = await drawnIn(page, 1_000);
      const buttons = page.getByRole('main').getByRole('button');
      const start = buttons.filter({ hasText: /Start|Play|Iniciar|Reproducir/ });
      const button = (await start.count())
        ? start.first()
        : canvas.locator('xpath=following::button[2]');
      const name = (await button.innerText()).trim();
      await button.click();
      await page.mouse.move(5, 5);
      await canvas.evaluate((node) => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await page.waitForTimeout(8_000);
      const text = () => page.locator('main').innerText();
      const [one, words] = [await canvas.screenshot(), await text()];
      const frames = await drawnIn(page, 2_000);
      const [two, later] = [await canvas.screenshot(), await text()];
      say(
        `SIMULATED ${lesson} ${motion}: "${name}", ${still} frames in a second before it; ${frames} in two seconds after eight, ${await different(page, one, two)} pixels move, figures ${words === later ? 'stay' : 'change'}`,
      );
    }
  });
