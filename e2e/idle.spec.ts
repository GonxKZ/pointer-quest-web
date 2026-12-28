import { expect, test, type Page } from '@playwright/test';
import { pages } from './support/pages';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    // React reports every update to this hook, also in a production build
    const hook = {
      repaints: 0,
      renderers: new Map(),
      supportsFiber: true,
      inject: () => 1,
      checkDCE() {},
      onCommitFiberRoot() {
        hook.repaints += 1;
      },
      onCommitFiberUnmount() {},
      onPostCommitFiberRoot() {},
    };
    Object.assign(window, { __REACT_DEVTOOLS_GLOBAL_HOOK__: hook });
  });
});

/** Repaints per second while nobody touches the page. */
async function repaintsAtRest(page: Page): Promise<number> {
  const count = () => page.evaluate<number>('__REACT_DEVTOOLS_GLOBAL_HOOK__.repaints');
  const seconds = 3;
  await page.waitForTimeout(5_000);
  const before = await count();
  expect(before).toBeGreaterThan(0);
  await page.waitForTimeout(seconds * 1_000);
  return ((await count()) - before) / seconds;
}

for (const path of [...pages, '/lessons/12']) {
  test(`${path} does not repaint at rest`, async ({ page }) => {
    await page.goto(path);
    expect(await repaintsAtRest(page)).toBeLessThan(5);
  });
}

test('choosing a theme does not leave the page repainting', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /^Current theme/ }).click();
  expect(await repaintsAtRest(page)).toBeLessThan(5);
});
