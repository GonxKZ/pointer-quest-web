import { expect, test } from '@playwright/test';

/** The first block of each lesson, and how its code starts in the source. */
const firstBlocks = [
  {
    path: '/lessons/1',
    name: 'Basic Pointer Declaration',
    start: '#include <iostream>\n\nint main() {\n',
  },
  {
    path: '/lessons/7',
    name: 'C++ code',
    start: '#include <iostream>\n\nint main() {\n    int value = 42;\n',
  },
  // This one still paints its own blocks. They have no name, and what scrolls is the text
  {
    path: '/lessons/25',
    start: "// std::span doesn't own data\nstd::span<int> span(data, size);\n",
  },
  {
    path: '/lessons/61',
    name: 'C++ code',
    start: '// Legal strict aliasing examples\nvoid legal_aliasing() {\n    int x = 42;\n',
  },
];

for (const { path, name, start } of firstBlocks) {
  test(`the first block of ${path} reads as C++ and moves with the keyboard`, async ({ page }) => {
    // Narrow enough for the longest line not to fit
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto(path);
    const area = name
      ? page.getByRole('group', { name, exact: true }).first()
      : page.locator('pre').first();
    await expect(area).toBeVisible();
    const code = await area.locator('xpath=descendant-or-self::pre').textContent();
    expect(code?.slice(0, start.length)).toBe(start);

    // The focus is lost if the lesson hides again because its scene is loading. Then it starts over
    await expect(async () => {
      await page.keyboard.press('Tab');
      expect(await area.evaluate((element) => element === document.activeElement)).toBe(true);
      await page.keyboard.press('ArrowRight');
      await expect
        .poll(() => area.evaluate((element) => element.scrollLeft), { timeout: 5_000 })
        .toBeGreaterThan(0);
    }).toPass({ intervals: [0], timeout: 60_000 });
  });
}

test('the band of a line is behind that line', async ({ page }) => {
  await page.goto('/lessons/3');
  const area = page.getByRole('group', { name: 'Ejemplo de Dangling Pointer (¡NO HAGAS ESTO!)' });
  await expect(area.locator('[data-line]')).toHaveCount(3);
  const drift = await area.evaluate((element) => {
    const code = element.querySelector('pre')!;
    const { top, height } = code.getBoundingClientRect();
    const lineHeight = height / code.textContent!.split('\n').length;
    return [...element.querySelectorAll<HTMLElement>('[data-line]')].map((band) => {
      const box = band.getBoundingClientRect();
      const expected = top + (Number(band.dataset.line) - 1) * lineHeight;
      return Math.max(Math.abs(box.top - expected), Math.abs(box.height - lineHeight));
    });
  });
  for (const pixels of drift) expect(pixels).toBeLessThan(1);
});

for (const path of ['/lessons/61', '/lessons/93']) {
  test(`${path} does not repaint at rest or write about long tasks`, async ({ page }) => {
    const messages: string[] = [];
    page.on('console', (message) => messages.push(message.text()));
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
    await page.goto(path);
    await expect(page.locator('pre').first()).toBeVisible();

    const repaints = () => page.evaluate<number>('__REACT_DEVTOOLS_GLOBAL_HOOK__.repaints');
    const seconds = 3;
    await page.waitForTimeout(5_000);
    const before = await repaints();
    expect(before).toBeGreaterThan(0);
    await page.waitForTimeout(seconds * 1_000);
    expect(((await repaints()) - before) / seconds).toBeLessThan(5);
    expect(messages.filter((message) => /long task/i.test(message))).toEqual([]);
  });
}

for (const lesson of [86, 87, 88, 90, 91, 92]) {
  test(`lesson ${lesson} shows no empty code card`, async ({ page }) => {
    await page.goto(`/lessons/${lesson}`);
    const blocks = page.locator('pre');
    await expect(blocks.first()).toBeVisible();
    const texts = await blocks.allTextContents();
    expect(texts.filter((text) => text.trim() === '')).toEqual([]);
  });
}

for (const path of ['/progress', '/analytics']) {
  test(`every bar of ${path} has a name`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('main').getByRole('heading').first()).toBeVisible();
    for (const bar of await page.getByRole('progressbar').all())
      await expect(bar).toHaveAccessibleName(/\S/);
  });
}
