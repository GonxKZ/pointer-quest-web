import { expect, test } from '@playwright/test';
import { cross, different, drawn, drawnIn, open, prepare, rest, save, say } from './tools';

test.beforeEach(({ page }) => prepare(page));

for (const lesson of [1, 3, 12, 14, 24, 38, 46, 52, 62, 75, 98, 113, 117, 120])
  test(`PLACE ${lesson}: a still scene comes back to the same place`, async ({ page }) => {
    const canvas = await open(page, lesson, 'reduce');
    await rest(page);
    const first = await canvas.screenshot();
    for (let i = 0; i < 6; i++) {
      await cross(page, canvas);
      await rest(page);
    }
    const last = await canvas.screenshot();
    save(`place-${lesson}-a`, first);
    save(`place-${lesson}-b`, last);
    say(`PLACE ${lesson}: ${await different(page, first, last)} pixels differ after six wakes`);
  });

test('DELTA 38: the reference count of a still simulation', async ({ page }) => {
  const canvas = await open(page, 38, 'reduce');
  await page.getByRole('button', { name: /Simulación/ }).click();
  await rest(page);
  const first = await canvas.screenshot();
  save('delta-38-00', first);
  for (let i = 1; i <= 20; i++) {
    await cross(page, canvas);
    await rest(page);
    if (i % 5 === 0) {
      const now = await canvas.screenshot();
      save(`delta-38-${String(i).padStart(2, '0')}`, now);
      say(`DELTA 38: ${await different(page, first, now)} pixels differ after ${i} wakes`);
    }
  }
});

for (const motion of ['reduce', 'no-preference'] as const)
  test(`DRAG ${motion}: a drag that leaves the scene`, async ({ page }) => {
    const canvas = await open(page, 38, motion);
    if (motion === 'reduce') await rest(page);
    const box = (await canvas.boundingBox())!;
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    await page.mouse.move(x, y);
    await page.mouse.down();
    for (let i = 1; i <= 10; i++) await page.mouse.move(x - i * 30, y);
    // Out of the scene, to the left of it, with the button still down
    await page.mouse.move(box.x - 30, y);
    await page.waitForTimeout(4_000);
    const before = await canvas.screenshot();
    const frames = await drawn(page);
    for (let i = 1; i <= 20; i++) await page.mouse.move(box.x - 30 - (i % 2 ? 20 : 0), y - i * 8);
    await page.waitForTimeout(1_500);
    const after = await canvas.screenshot();
    say(
      `DRAG ${motion}: ${(await drawn(page)) - frames} frames and ${await different(page, before, after)} pixels while the drag goes on outside`,
    );
    save(`drag-${motion}-a`, before);
    save(`drag-${motion}-b`, after);
    await page.mouse.up();
    await page.mouse.move(x, y);
    await page.waitForTimeout(3_500);
    const back = await canvas.screenshot();
    save(`drag-${motion}-c`, back);
    say(`DRAG ${motion}: ${await different(page, after, back)} pixels change when the pointer comes back`);
  });

test('TYPED: what somebody writes reaches the scenes of 13, 28 and 31', async ({ page }) => {
  for (const [lesson, first] of [[28, '42'], [31, './program']] as const) {
    const canvas = await open(page, lesson, 'reduce');
    const field = page.locator('main input[type="text"]').first();
    await expect(field).toHaveValue(first);
    await rest(page);
    save(`typed-${lesson}-a`, await canvas.screenshot());
    await field.fill('日本 año 🔒');
    await page.waitForTimeout(4_000);
    save(`typed-${lesson}-b`, await canvas.screenshot());
    await field.fill('7 plain');
    await page.waitForTimeout(4_000);
    save(`typed-${lesson}-c`, await canvas.screenshot());
    const frames = await drawnIn(page, 6_000);
    say(`TYPED ${lesson}: done, ${frames} frames in six seconds after it`);
  }
  const canvas = await open(page, 13, 'reduce');
  await page.locator('main input').first().fill('日本 año 🔒.txt');
  await page.getByRole('button', { name: 'Function Pointer' }).click();
  await rest(page);
  save('typed-13-b', await canvas.screenshot());
});

const actions: Record<number, (string | RegExp)[]> = {
  2: ['p = &x'],
  3: ['1. Entrar al Scope { }', '2. d = &inner', '3. Salir del Scope'],
  5: [/^delete d$/],
  12: ['1. Crear ptr1', '2. Move Constructor'],
  16: ['1. Crear shared_ptr', '2. Crear weak_ptr', '4. Destruir shared_ptr'],
  19: ['1. Crear vector compartido', /Aliasing a elemento/, /Trigger reallocation/],
  28: ['reinterpret_cast'],
  38: [/^Escenario 1/],
  46: [/PIMPL/],
  52: ['int* findElement'],
  58: [/MOVE/i],
};
for (const lesson in actions)
  test(`ACTIONS ${lesson}: the same buttons, still and moving`, async ({ page }) => {
    for (const motion of ['reduce', 'no-preference'] as const) {
      const canvas = await open(page, Number(lesson), motion);
      if (motion === 'reduce') await rest(page);
      for (const name of actions[lesson]) {
        await page.getByRole('main').getByRole('button', { name }).first().click();
        await page.waitForTimeout(1_200);
      }
      await page.mouse.move(5, 5);
      await page.waitForTimeout(6_000);
      save(`actions-${lesson.padStart(3, '0')}-${motion}`, await canvas.screenshot());
    }
    say(`ACTIONS ${lesson}: done`);
  });

for (const lesson of [73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 97, 106, 107])
  test(`SIMULATION ${lesson}: with less motion, after its button`, async ({ page }) => {
    const canvas = await open(page, lesson, 'reduce');
    await rest(page);
    const buttons = page.getByRole('main').getByRole('button');
    const start = buttons.filter({ hasText: /Start|Play|Iniciar|Reproducir/ });
    const button = (await start.count())
      ? start.first()
      : canvas.locator('xpath=following::button[1]');
    const name = (await button.innerText()).trim();
    await button.click();
    await page.waitForTimeout(8_000);
    const frames = await drawnIn(page, 2_000);
    const stop = await buttons.filter({ hasText: /Stop|Pause|Detener|Pausar/ }).count();
    say(`SIMULATION ${lesson}: "${name}" → ${frames} frames in two seconds, eight seconds later; ${stop} buttons to stop it`);
  });

test('PANEL: the preference kept by the accessibility panel', async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem('pq-accessibility-preferences', JSON.stringify({ reducedMotion: true })),
  );
  await open(page, 113, 'no-preference');
  await rest(page);
  say('PANEL: at rest');
});

test('RESIZE: a still scene is drawn again at its new size', async ({ page }) => {
  const canvas = await open(page, 14, 'reduce');
  await rest(page);
  await page.setViewportSize({ width: 900, height: 700 });
  await canvas.scrollIntoViewIfNeeded();
  await rest(page);
  const resized = await canvas.screenshot();
  await open(page, 14, 'reduce');
  await rest(page);
  const fresh = await page.locator('main canvas').first().screenshot();
  save('resize-a', resized);
  save('resize-b', fresh);
  say(`RESIZE: ${await different(page, resized, fresh)} pixels differ from a page opened at that size`);
});

test('AWAY: a still scene out of sight and back', async ({ page }) => {
  const canvas = await open(page, 98, 'reduce');
  await rest(page);
  await page.addStyleTag({ content: 'body { padding-bottom: 3000px }' });
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(canvas).not.toBeInViewport();
  say(`AWAY: ${await drawnIn(page, 3_000)} frames in three seconds out of sight`);
  await canvas.scrollIntoViewIfNeeded();
  await rest(page);
  save('away', await canvas.screenshot());
});

test('LATE: the font arrives after five seconds', async ({ page }) => {
  await page.route('**/*.woff', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 5_000));
    await route.continue();
  });
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.goto('/lessons/52');
  await expect(page.locator('main h1').first()).toBeVisible();
  const canvas = page.locator('main canvas').first();
  await canvas.scrollIntoViewIfNeeded();
  await page.waitForTimeout(2_500);
  save('late-before', await canvas.screenshot());
  await page.waitForTimeout(8_000);
  await rest(page);
  save('late-after', await canvas.screenshot());
  say('LATE: done');
});

test('NOFONT: the font never arrives', async ({ page }) => {
  const messages: string[] = [];
  page.on('console', (message) => messages.push(message.text().slice(0, 200)));
  await page.route('**/*.woff', (route) => route.abort());
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.goto('/lessons/52');
  await expect(page.locator('main h1').first()).toBeVisible();
  const canvas = page.locator('main canvas').first();
  await canvas.scrollIntoViewIfNeeded();
  await page.waitForTimeout(12_000);
  save('nofont', await canvas.screenshot());
  say(`NOFONT: the text of the lesson is there. ${JSON.stringify(messages.slice(0, 4))}`);
});

test('HURRY: thirty lessons in a row without waiting', async ({ page }) => {
  const messages: string[] = [];
  page.on('console', (message) => messages.push(`${message.type()}: ${message.text().slice(0, 160)}`));
  page.on('pageerror', (error) => messages.push(`pageerror: ${error.message.slice(0, 160)}`));
  await open(page, 1, 'no-preference');
  for (let lesson = 2; lesson <= 31; lesson++) {
    await page.evaluate((to) => {
      window.history.pushState({}, '', to);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }, `/lessons/${lesson}`);
    await page.waitForTimeout(400);
  }
  const canvas = page.locator('main canvas').first();
  await canvas.scrollIntoViewIfNeeded();
  await page.waitForTimeout(6_000);
  save('hurry', await canvas.screenshot());
  say(`HURRY: ${await drawnIn(page, 2_000)} frames in two seconds in the last one`);
  for (const message of new Set(messages)) say(`HURRY: ${message}`);
});

test('ZOOM: Ctrl and the wheel move the camera and not the page', async ({ page }) => {
  const canvas = await open(page, 14, 'reduce');
  await rest(page);
  const box = (await canvas.boundingBox())!;
  const scroll = await page.evaluate(() => window.scrollY);
  const before = await canvas.screenshot();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.keyboard.down('Control');
  for (let i = 0; i < 5; i++) await page.mouse.wheel(0, -200);
  await page.keyboard.up('Control');
  await page.mouse.move(5, 5);
  await rest(page);
  const after = await canvas.screenshot();
  save('zoom-a', before);
  save('zoom-b', after);
  say(
    `ZOOM: ${await different(page, before, after)} pixels change and the page moves ${(await page.evaluate(() => window.scrollY)) - scroll}`,
  );
});
