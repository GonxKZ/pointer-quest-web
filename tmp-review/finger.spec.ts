import { expect, test } from '@playwright/test';
import { drawn, prepare, say } from './tools';

// The same steps as the test of the branch, with and without the finger, and waiting or not for the page to stop
for (const mutant of ['none', 'finger'])
  for (const touch of [true, false])
    for (const settle of [false, true])
      test(`FINGER rule ${mutant === 'none'}, touch ${touch}, settle ${settle}`, async ({ page }) => {
        await prepare(page, mutant);
        await page.setViewportSize({ width: 375, height: 667 });
        await page.goto('/lessons/14');
        const canvas = page.locator('main canvas');
        await canvas.scrollIntoViewIfNeeded();
        await expect.poll(() => drawn(page)).toBeGreaterThan(0);
        const scrolled = () => page.evaluate(() => window.scrollY);
        if (settle)
          await expect
            .poll(async () => {
              const one = await scrolled();
              await page.waitForTimeout(700);
              return (await scrolled()) - one;
            })
            .toBe(0);
        const box = (await canvas.boundingBox())!;
        const before = await scrolled();
        if (touch) {
          const browser = await page.context().newCDPSession(page);
          const finger = (type: 'touchStart' | 'touchMove', up: number) =>
            browser.send('Input.dispatchTouchEvent', {
              type,
              touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2 - up }],
            });
          await finger('touchStart', 0);
          for (let up = 15; up <= 150; up += 15) await finger('touchMove', up);
        }
        await page.waitForTimeout(3_000);
        const action = await canvas.evaluate((node) => {
          const found = [];
          for (let at: Element | null = node; at && found.length < 5; at = at.parentElement)
            found.push(getComputedStyle(at).touchAction);
          return found.join(' < ');
        });
        say(
          `FINGER rule ${mutant === 'none'}, touch ${touch}, settle ${settle}: ${before} → ${await scrolled()} (${action})`,
        );
      });
