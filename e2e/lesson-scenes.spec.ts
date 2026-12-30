import { existsSync, readFileSync } from 'fs';
import { expect, test, type Page } from '@playwright/test';

declare global {
  interface Window {
    /** Frames that the scenes have drawn, and times that the page has said that the lesson is loading. */
    counts: { frames: number; waits: number };
  }
}

// The scenes never stop, and recording each frame would take longer than the test
test.use({ trace: 'off' });

let foreign: string[];
let errors: string[];

test.beforeEach(async ({ page, baseURL }) => {
  foreign = [];
  errors = [];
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
          if (node.textContent?.includes('Cargando Lección')) window.counts.waits += 1;
    }).observe(document, { childList: true, subtree: true });
  });
});

/** The first heading of the lesson, which comes after the panel with the steps. */
const titleOf = (page: Page) =>
  page.locator('main :is(h1, h2, h3):not([aria-label="Visualización paso a paso"] *)').first();

const drawnFrames = (page: Page) => page.evaluate(() => window.counts.frames);
const scrolled = (page: Page) => page.evaluate(() => scrollY);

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
  await page.mouse.wheel(0, -100_000);
  await expect.poll(() => scrolled(page)).toBe(0);

  await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' });
  return page.evaluate(async (known) => {
    const { axe } = window as unknown as { axe: typeof import('axe-core') };
    const { violations } = await axe.run({ elementRef: true, resultTypes: ['violations'] });
    const problems: { rule: string; element: Element }[] = violations.flatMap(({ id, nodes }) =>
      nodes.map(({ element }) => ({ rule: id, element: element! })),
    );

    const edge = document.documentElement.clientWidth + 1;
    const range = document.createRange();
    const rightOf = (node: Node) => {
      range.selectNode(node);
      return range.getBoundingClientRect().right;
    };
    const canBeReached = (element: Element | null): boolean =>
      element !== null &&
      (/auto|scroll/.test(getComputedStyle(element).overflowX) ||
        canBeReached(element.parentElement));
    const nodes = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
    );
    while (nodes.nextNode()) {
      const node = nodes.currentNode;
      const parent = node.parentElement!;
      // Only the first one that goes out, not everything that it takes along
      if (rightOf(node) <= edge || rightOf(parent) > edge) continue;
      const element = node instanceof Element ? node : parent;
      if (getComputedStyle(element).visibility === 'visible' && !canBeReached(parent))
        problems.push({ rule: 'overflow', element });
    }

    // Without the classes of styled-components, which change in each build
    const pathTo = (element: Element): string => {
      const { id, localName, parentElement: parent } = element;
      if (id || !parent) return id ? `#${id}` : localName;
      return `${pathTo(parent)} > ${localName}:nth-child(${[...parent.children].indexOf(element) + 1})`;
    };
    return problems.map(({ rule, element }) => ({
      rule,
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
        const canvas = page.locator('main canvas');
        await expect(canvas).toHaveAccessibleName(/\S/);
        await expect(canvas).toHaveAccessibleDescription(/\S/);
        await canvas.scrollIntoViewIfNeeded();
        const box = (await canvas.boundingBox())!;
        expect(box.height).toBeGreaterThanOrEqual(300);

        if (reducedMotion === 'no-preference') {
          await expect.poll(() => drawnFrames(page)).toBeGreaterThan(0);
          // Some lessons are too short for their scene to go out of sight
          await page.evaluate(() => (document.body.style.paddingBottom = '3000px'));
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

      // Once for its own code. Another one would mean that the scene has hidden the text
      expect(await page.evaluate(() => window.counts.waits)).toBe(1);
      await expect(titleOf(page)).toBeVisible();
      expect(foreign).toEqual([]);
      expect(errors).toEqual([]);
    }

    for (const rule in own)
      for (const selector in own[rule])
        if (!used.has(`${rule}: ${selector}`))
          console.warn(`::warning file=${file}::Nothing breaks this now: ${rule}, ${selector}`);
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
  await browser.send('Input.synthesizeScrollGesture', {
    x: box.x + box.width / 2,
    y: box.y + box.height / 2,
    yDistance: -150,
    gestureSourceType: 'touch',
  });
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
  const visit = (path: string) =>
    page.evaluate((to) => {
      history.pushState({}, '', to);
      dispatchEvent(new PopStateEvent('popstate'));
    }, path);
  const nodesAfterTheRound = async () => {
    for (const lesson of [1, 14, 25, 38, 52, 61, 75, 96, 105, 117]) {
      const before = await drawnFrames(page);
      await visit(`/lessons/${lesson}`);
      await page.locator('main canvas').scrollIntoViewIfNeeded();
      await expect.poll(() => drawnFrames(page)).toBeGreaterThan(before);
    }
    await visit('/lessons');
    // Fiber lets go of a canvas half a second after it leaves the page
    await page.waitForTimeout(2_000);
    await browser.send('HeapProfiler.collectGarbage');
    return (await browser.send('Memory.getDOMCounters')).nodes;
  };

  const first = await nodesAfterTheRound();
  expect(await nodesAfterTheRound()).toBeLessThanOrEqual(first);
});
