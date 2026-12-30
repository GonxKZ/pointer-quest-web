import { existsSync, readFileSync } from 'fs';
import { expect, test, type Page } from '@playwright/test';

declare global {
  interface Window {
    /** Frames that the scenes have drawn, and times that a lesson has given way to «Cargando». */
    counts: { frames: number; waits: number };
  }
}

// The scenes never stop, and recording each frame would take longer than the test
test.use({ trace: 'off' });

/** What the page asks other servers, and its errors. */
const foreign: string[] = [];
const errors: string[] = [];

test.beforeEach(async ({ page, baseURL }) => {
  foreign.length = 0;
  errors.length = 0;
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route(
    (url) => url.protocol.startsWith('http') && url.origin !== baseURL,
    (route) => {
      foreign.push(route.request().url());
      return route.abort();
    },
  );
  await page.addInitScript(() => {
    window.counts = { frames: 0, waits: 0 };
    const { prototype } = WebGL2RenderingContext;
    const { clear } = prototype;
    prototype.clear = function (mask) {
      window.counts.frames += 1;
      clear.call(this, mask);
    };
    new MutationObserver((changes) => {
      for (const { addedNodes } of changes)
        for (const node of addedNodes)
          // The lesson has a canvas once its code has arrived
          if (node.textContent?.includes('Cargando') && document.querySelector('main canvas'))
            window.counts.waits += 1;
    }).observe(document, { childList: true, subtree: true });
  });
});

/** The first heading of the lesson, which comes after the panel with the steps. */
const titleOf = (page: Page) =>
  page.locator('main :is(h1, h2, h3):not([aria-label="Visualización paso a paso"] *)').first();

const drawnFrames = (page: Page) => page.evaluate(() => window.counts.frames);
const scrolled = (page: Page) => page.evaluate(() => window.scrollY);

/** Waits until the scene has drawn something and stops for longer than the timers that change some scenes. */
async function expectRest(page: Page) {
  await expect.poll(() => drawnFrames(page)).toBeGreaterThan(0);
  await expect
    .poll(async () => {
      const before = await drawnFrames(page);
      await page.waitForTimeout(1_500);
      return (await drawnFrames(page)) - before;
    })
    .toBe(0);
}

/** For each rule, the selectors of what still breaks it and why. docs/escenas-3d.md explains them. */
type Known = Record<string, Record<string, string>>;

const readKnown = (file: string): Known =>
  existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as Known) : {};

/** What axe finds and what sticks out of the screen, each one with the known selectors that it matches. */
async function findProblems(page: Page, known: Known) {
  // Some buttons float over the page, and what they cover depends on where it is
  await page.mouse.move(0, 0);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(() => page.evaluate(() => window.scrollX + window.scrollY)).toBe(0);

  await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' });
  return page.evaluate(async (known) => {
    const { axe } = window as unknown as { axe: typeof import('axe-core') };
    const { violations } = await axe.run({ elementRef: true, resultTypes: ['violations'] });
    const problems = violations.flatMap(({ id, nodes }) =>
      nodes.map(({ element, any, all, none }) => ({
        rule: id,
        element: element as Element,
        why: [...any, ...all, ...none].map(({ message }) => message).join('. '),
      })),
    );

    const range = document.createRange();
    const rightOf = (node: Node) => {
      // The box of a range with an element would also take in the text that scrolls inside it
      if (node instanceof Element) return node.getBoundingClientRect().right;
      range.selectNode(node);
      return range.getBoundingClientRect().right;
    };
    const findOverflow = (parent: Element) => {
      const { overflowX } = getComputedStyle(parent);
      // What scrolls can be reached, and what is cut down to a pixel is for screen readers
      if (/auto|scroll/.test(overflowX) || (overflowX === 'hidden' && parent.clientWidth <= 1))
        return;
      for (const node of parent.childNodes) {
        const element = node instanceof Element ? node : parent;
        const excess = Math.round(rightOf(node) - document.documentElement.clientWidth);
        if (excess <= 1) {
          if (node instanceof Element) findOverflow(node);
        } else if (getComputedStyle(element).visibility === 'visible') {
          // Only the first one that goes out, not everything that it takes along
          problems.push({ rule: 'overflow', element, why: `${excess} pixels out of the screen` });
        }
      }
    };
    findOverflow(document.body);

    // Without the classes of styled-components, which change in each build
    const pathTo = (element: Element): string => {
      const { id, localName, parentElement: parent } = element;
      if (id || !parent) return id ? `#${id}` : localName;
      return `${pathTo(parent)} > ${localName}:nth-child(${[...parent.children].indexOf(element) + 1})`;
    };
    return problems.map(({ rule, element, why }) => ({
      rule,
      why,
      path: pathTo(element),
      html: element.outerHTML.slice(0, 300),
      selectors: Object.keys(known[rule] ?? {}).filter((selector) => element.matches(selector)),
    }));
  }, known);
}

for (let lesson = 1; lesson <= 120; lesson++) {
  test(`lesson ${lesson} shows its text and its scene`, async ({ page }) => {
    const file = `e2e/known/lesson-${String(lesson).padStart(3, '0')}.json`;
    const own = readKnown(file);
    const known = readKnown('e2e/known/shared.json');
    for (const rule in own) known[rule] = { ...known[rule], ...own[rule] };
    const used = new Set<string>();

    for (const { width, height, reducedMotion } of [
      { width: 1440, height: 900, reducedMotion: 'no-preference' },
      { width: 375, height: 667, reducedMotion: 'reduce' },
    ] as const) {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ colorScheme: 'dark', reducedMotion });
      await page.goto(`/lessons/${lesson}`);
      await expect(titleOf(page)).toBeVisible();

      // Lesson 37 is the only one without a scene
      if (lesson !== 37) {
        // Some lessons are too short for their scene to go out of sight
        await page.addStyleTag({ content: 'body { padding-bottom: 3000px }' });
        const canvas = page.locator('main canvas');
        await expect(canvas).toHaveAccessibleName(/\S/);
        await expect(canvas).toHaveAccessibleDescription(/\S/);
        await canvas.scrollIntoViewIfNeeded();
        await expect.poll(() => drawnFrames(page)).toBeGreaterThan(0);
        const box = (await canvas.boundingBox())!;
        expect(box.height).toBeGreaterThanOrEqual(300);

        if (reducedMotion === 'no-preference') {
          await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
          await page.mouse.wheel(0, 3_000);
          await expect(canvas).not.toBeInViewport();
        }
        await expectRest(page);
      }

      const problems = await findProblems(page, known);
      problems.forEach(({ rule, selectors }) =>
        selectors.forEach((selector) => used.add(`${rule}: ${selector}`)),
      );
      expect.soft(problems.filter(({ selectors }) => !selectors.length)).toEqual([]);

      expect(await page.evaluate(() => window.counts.waits)).toBe(0);
      await expect(titleOf(page)).toBeVisible();
      expect(foreign).toEqual([]);
      expect(errors).toEqual([]);
    }

    for (const rule in own)
      for (const selector in own[rule])
        if (!used.has(`${rule}: ${selector}`))
          process.stdout.write(
            `::warning file=${file}::Nothing breaks this now: ${rule}, ${selector}\n`,
          );
  });
}

test('/3d shows its title and its scene', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/3d');
  await expect(page.locator('main canvas')).toHaveAccessibleName(/\S/);
  await expectRest(page);
  await expect(page.getByRole('main').getByRole('heading').first()).toBeVisible();
  expect(foreign).toEqual([]);
  expect(errors).toEqual([]);
});

test('a finger over a scene moves the page', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('/lessons/14');
  const canvas = page.locator('main canvas');
  await canvas.scrollIntoViewIfNeeded();
  await expect.poll(() => drawnFrames(page)).toBeGreaterThan(0);

  const box = (await canvas.boundingBox())!;
  const before = await scrolled(page);
  const browser = await page.context().newCDPSession(page);
  const finger = (type: 'touchStart' | 'touchMove', up: number) =>
    browser.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2 - up }],
    });
  await finger('touchStart', 0);
  for (let up = 15; up <= 150; up += 15) await finger('touchMove', up);
  await expect.poll(() => scrolled(page)).toBeGreaterThan(before);
});

test('without WebGL, a text takes the place of the scene', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto('/lessons/14');
  await expect(page.getByText('This browser has no WebGL')).toBeVisible();
  await expect(titleOf(page)).toBeVisible();
});

test('ten lessons opened twice leave no nodes behind', async ({ page }) => {
  await page.goto('/lessons');
  const browser = await page.context().newCDPSession(page);
  const canvas = page.locator('main canvas');
  const visit = (path: string) =>
    page.evaluate((to) => {
      window.history.pushState({}, '', to);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }, path);
  // The first of them can still show the scene as it was
  const waitForFrames = async () => {
    await canvas.scrollIntoViewIfNeeded();
    const before = await drawnFrames(page);
    await expect.poll(() => drawnFrames(page)).toBeGreaterThan(before + 2);
  };
  const nodesAfterTheRound = async () => {
    for (const lesson of [1, 2, 14, 25, 38, 52, 75, 96, 105, 117]) {
      await visit(`/lessons/${lesson}`);
      await waitForFrames();
      if (lesson === 2) {
        // Its arrow goes before the scene does, but three.js still remembers who has drawn it
        await page.getByRole('button', { name: 'p = &x' }).click();
        await waitForFrames();
        await page.getByRole('button', { name: 'Reset', exact: true }).click();
        await waitForFrames();
      }
      await visit('/lessons');
      await expect(canvas, `Lesson ${lesson} gives way to the list`).toHaveCount(0);
    }
    // Fiber lets go of a canvas half a second after it leaves the page
    await page.waitForTimeout(1_000);
    await browser.send('HeapProfiler.collectGarbage');
    return (await browser.send('Memory.getDOMCounters')).nodes;
  };

  const first = await nodesAfterTheRound();
  const second = await nodesAfterTheRound();
  // React and fiber each hold the last scene that they saw, which can be the same one or two. If every visit left
  // something behind, there would be ten nodes more at the least
  expect(second - first).toBeLessThan(10);
});
