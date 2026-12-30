import { mkdirSync } from 'fs';
import { test } from '@playwright/test';
import { prepare, say } from './tools';

test.beforeEach(({ page }) => prepare(page));

// The lessons that got their styles back, at the widths that the test of the branch does not open
for (const lesson of [43, 46, 96, 98, 99, 100, 101, 102, 103, 104, 105, 108, 109, 110, 111, 112, 113, 114, 115, 116])
  test(`WIDTHS ${lesson}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
    for (const width of [320, 768, 1024]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(`/lessons/${lesson}`);
      await page.locator('main canvas').first().waitFor();
      await page.waitForTimeout(1_500);
      const out = await page.evaluate(() => {
        const found: string[] = [];
        const look = (parent: Element) => {
          const { overflowX } = getComputedStyle(parent);
          if (/auto|scroll|clip/.test(overflowX) || (overflowX === 'hidden' && parent.clientWidth <= 1)) return;
          for (const node of parent.children) {
            const excess = Math.round(node.getBoundingClientRect().right - document.documentElement.clientWidth);
            if (excess <= 1) look(node);
            else if (getComputedStyle(node).visibility === 'visible')
              found.push(`${node.localName}.${(node.getAttribute('class') ?? '').replace(/sc-\w+|\b[a-zA-Z]{5,7}\b/g, '').trim()} +${excess} «${(node.textContent ?? '').trim().slice(0, 30)}»`);
          }
        };
        look(document.querySelector('main')!);
        return found;
      });
      say(`WIDTHS ${lesson} ${width}: ${out.length} out ${JSON.stringify(out.slice(0, 5))}`);
    }
    mkdirSync('tmp-review/pictures', { recursive: true });
    for (const scheme of ['dark', 'light'] as const) {
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
      await page.goto(`/lessons/${lesson}`);
      await page.locator('main canvas').first().waitFor();
      await page.waitForTimeout(3_000);
      await page.screenshot({ path: `tmp-review/pictures/page-${lesson}-${scheme}.jpg`, type: 'jpeg', quality: 60, fullPage: true, clip: { x: 0, y: 0, width: 1280, height: 3200 } });
    }
  });
