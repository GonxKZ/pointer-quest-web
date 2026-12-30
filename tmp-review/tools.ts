import { mkdirSync, writeFileSync } from 'fs';
import { expect, type Locator, type Page } from '@playwright/test';

declare global {
  interface Window {
    drawn: number;
    mutant?: string;
  }
}

/** Counts the frames of every scene, and turns off one protection when MUTANT names it. */
export async function prepare(page: Page, mutant = process.env.MUTANT ?? '') {
  await page.addInitScript((name) => {
    window.drawn = 0;
    window.mutant = name;
    const { prototype } = WebGL2RenderingContext;
    const { clear } = prototype;
    prototype.clear = function (mask) {
      window.drawn += 1;
      clear.call(this, mask);
    };
  }, mutant);
}

export const drawn = (page: Page) => page.evaluate(() => window.drawn);

export async function drawnIn(page: Page, milliseconds: number) {
  const before = await drawn(page);
  await page.waitForTimeout(milliseconds);
  return (await drawn(page)) - before;
}

export async function open(page: Page, lesson: number | '3d', motion: 'reduce' | 'no-preference') {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: motion });
  await page.goto(lesson === '3d' ? '/3d' : `/lessons/${lesson}`);
  const canvas = page.locator('main canvas').first();
  await canvas.waitFor();
  await canvas.scrollIntoViewIfNeeded();
  await expect.poll(() => drawn(page)).toBeGreaterThan(0);
  return canvas;
}

export async function rest(page: Page) {
  await expect.poll(() => drawnIn(page, 1_500), { timeout: 90_000 }).toBe(0);
}

export function save(name: string, picture: Buffer) {
  mkdirSync('tmp-review/pictures', { recursive: true });
  writeFileSync(`tmp-review/pictures/${name}.png`, picture);
}

/** How many pixels of two pictures differ in something that can be seen. */
export async function different(page: Page, one: Buffer, other: Buffer) {
  const blank = await page.context().newPage();
  const count = await blank.evaluate(
    async ([a, b]) => {
      const read = async (data: string) => {
        const image = new Image();
        image.src = `data:image/png;base64,${data}`;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = image.width;
        canvas.height = image.height;
        const context = canvas.getContext('2d')!;
        context.drawImage(image, 0, 0);
        return context.getImageData(0, 0, image.width, image.height);
      };
      const [first, second] = [await read(a), await read(b)];
      if (first.width !== second.width || first.height !== second.height) return -1;
      let changed = 0;
      for (let i = 0; i < first.data.length; i += 4)
        if ([0, 1, 2].some((c) => Math.abs(first.data[i + c] - second.data[i + c]) > 12)) changed++;
      return changed;
    },
    [one.toString('base64'), other.toString('base64')],
  );
  await blank.close();
  return count;
}

/** Moves the pointer over the scene and out of it, as somebody who crosses the page. */
export async function cross(page: Page, canvas: Locator) {
  const box = (await canvas.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.move(box.x + box.width / 2 + 10, box.y + box.height / 2 + 5);
  await page.mouse.move(5, 5);
}

export const say = (line: string) => process.stdout.write(`${line}\n`);
