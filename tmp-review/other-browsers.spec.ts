import { expect, test } from '@playwright/test';
import { drawn, drawnIn, open, prepare, rest, save, say } from './tools';

const browser = process.env.BROWSER_NAME ?? 'chromium';

test.beforeEach(({ page }) => prepare(page));

for (const lesson of [1, 14, 24, 38, 52, 75, 98, 110, 119, '3d'] as const)
  test(`${browser} ${lesson}: height, name, wheel and rest`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message.slice(0, 200)));
    let canvas = await open(page, lesson, 'no-preference');
    const box = (await canvas.boundingBox())!;
    save(`${browser}-${lesson}`, await canvas.screenshot());
    await expect(canvas).toHaveAccessibleName(/\S/);
    await page.addStyleTag({ content: 'body { padding-bottom: 3000px }' });
    const scroll = await page.evaluate(() => window.scrollY);
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(1_500);
    const moved = (await page.evaluate(() => window.scrollY)) - scroll;
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(1_000);
    const hidden = await drawnIn(page, 2_000);
    canvas = await open(page, lesson, 'reduce');
    await rest(page);
    const total = await drawn(page);
    say(
      `BROWSER ${browser} ${lesson}: ${Math.round(box.width)}x${Math.round(box.height)}, the wheel moves the page ${moved}, ${hidden} frames out of sight, rests after ${total}. ${JSON.stringify(errors)}`,
    );
  });
