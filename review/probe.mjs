// node review/probe.mjs <chromium|firefox|webkit> <old build> <new build> <name=sw.js> <scenario=times...>
// Changes the published version under open browsers, many times, and counts how each tab ends.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import * as playwright from '@playwright/test';
import { host, inPage, mainOf, sleep, until } from './lib.mjs';

const [engine, oldBuild, newBuild, worker, ...scenarios] = process.argv.slice(2);
const [workerName, workerFile] = worker.split('=');
const type = playwright[engine];
const VERSION = { [mainOf(oldBuild)]: 'OLD', [mainOf(newBuild)]: 'new' };
const shots = 'review/shots';
fs.mkdirSync(shots, { recursive: true });

const state = (page) =>
  Promise.race([
    sleep(20_000).then(() => ({ failed: 'no answer in 20 s' })),
    page.evaluate(inPage).then(
      (s) => ({ ...s, main: VERSION[s.main] ?? s.main }),
      (error) => ({ failed: error.message.split('\n')[0].slice(0, 90) }),
    ),
  ]);
const isNew = async (page) => {
  const s = await state(page);
  return s.main === 'new' && s.heading !== '';
};
async function open(context, address, waitUntil = 'load') {
  const page = await context.newPage();
  const tab = { page, asked: [] };
  page.on('request', (request) => {
    if (request.isNavigationRequest() && request.frame() === page.mainFrame())
      tab.asked.push(new URL(request.url()).pathname);
  });
  await page.goto(address, { waitUntil, timeout: 60_000 }).catch((error) => {
    tab.goto = error.message.split('\n')[0].slice(0, 100);
  });
  return tab;
}
const ready = (tab) =>
  until(
    () =>
      tab.page
        .evaluate(async () => Boolean(navigator.serviceWorker.controller) && Boolean(await caches.match('/lessons/5')))
        .catch(() => false),
    60_000,
  );

const todo = {
  // Somebody opened the site once, closed the browser and comes back after a deployment
  async comeback(address, latency, shot) {
    const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'profile-'));
    const site = await host(oldBuild, latency);
    let context = await type.launchPersistentContext(profile, { headless: true });
    const first = await open(context, `${site.url}/`);
    if ((await ready(first)) === null) return { broken: 'the old worker never took control' };
    await sleep(1_500);
    await context.close();
    site.publish(newBuild, workerFile);
    context = await type.launchPersistentContext(profile, { headless: true });
    const visit = await open(context, `${site.url}${address}`, 'commit');
    const took = await until(() => isNew(visit.page), 30_000);
    await sleep(2_500);
    const end = await state(visit.page);
    if (shot) await visit.page.screenshot({ path: `${shots}/${shot}.png` }).catch(() => {});
    const result = {
      ok: end.main === 'new' && end.heading !== '' && end.at === address.split('#')[0] && !end.controlled,
      clean: end.registrations?.length === 0 && end.copies === 0,
      took,
      asked: visit.asked.length,
      atTheServer: site.log.filter((e) => e.page).length,
      end,
      missing: site.missing(),
    };
    await context.close();
    await site.close();
    fs.rmSync(profile, { recursive: true, force: true });
    return result;
  },

  // Tabs that nobody touches. The old version looks for another worker every 30 minutes, and here one of them does it now
  async tabs(_, latency, shot) {
    const browser = await type.launch({ headless: true });
    const context = await browser.newContext();
    const site = await host(oldBuild, latency);
    const tabs = {
      'opened with a fragment': await open(context, `${site.url}/lessons/1#main-content`),
      'the skip link wrote it': await open(context, `${site.url}/lessons/1`),
      'a bare #': await open(context, `${site.url}/lessons/2#`),
      'a query and a fragment': await open(context, `${site.url}/lessons/3?from=mail%23x#main-content`),
      'without a fragment': await open(context, `${site.url}/progress`),
    };
    for (const tab of Object.values(tabs)) if ((await ready(tab)) === null) return { broken: 'the old worker never took control' };
    const reader = tabs['the skip link wrote it'].page;
    await reader.bringToFront();
    await reader.locator('a.skip-link[href="#main-content"]').focus();
    await reader.keyboard.press('Enter');
    await sleep(1_000);
    const written = new URL(reader.url()).hash;
    const before = Object.fromEntries(
      await Promise.all(Object.entries(tabs).map(async ([name, tab]) => [name, (await state(tab.page)).history])),
    );
    for (const tab of Object.values(tabs)) tab.asked.length = 0;
    site.publish(newBuild, workerFile);
    await tabs['without a fragment'].page.evaluate(async () => {
      (await navigator.serviceWorker.getRegistration()).update();
    });
    const took = await until(async () => {
      for (const tab of Object.values(tabs)) if (!(await isNew(tab.page))) return false;
      return true;
    }, 45_000);
    await sleep(4_000);
    const expected = {
      'opened with a fragment': '/lessons/1',
      'the skip link wrote it': '/lessons/1',
      'a bare #': '/lessons/2',
      'a query and a fragment': '/lessons/3?from=mail%23x',
      'without a fragment': '/progress',
    };
    const end = {};
    for (const [name, tab] of Object.entries(tabs)) {
      const s = await state(tab.page);
      end[name] = {
        ok: s.main === 'new' && s.heading !== '' && s.at === expected[name] && !s.controlled && tab.asked.length === 1,
        ...s,
        history: `${before[name]} to ${s.history}`,
        asked: tab.asked,
      };
    }
    if (shot) await tabs['opened with a fragment'].page.screenshot({ path: `${shots}/${shot}.png` }).catch(() => {});
    const next = await open(context, `${site.url}/lessons/4`);
    await until(() => isNew(next.page), 30_000);
    const last = await state(next.page);
    const result = {
      ok: Object.values(end).every((tab) => tab.ok) && last.main === 'new' && next.asked.length === 1,
      clean: last.registrations?.length === 0 && last.copies === 0,
      took,
      written,
      end,
      next: { ...last, asked: next.asked },
    };
    await browser.close();
    await site.close();
    return result;
  },

  // The server gives the new worker but still the old pages, with six tabs open. Do they load again and again?
  async mixed(_, latency) {
    const browser = await type.launch({ headless: true });
    const context = await browser.newContext();
    const site = await host(oldBuild, latency);
    const tabs = [];
    for (const address of ['/', '/lessons/1#main-content', '/lessons/2', '/lessons/3#main-content', '/progress', '/data'])
      tabs.push(await open(context, `${site.url}${address}`));
    for (const tab of tabs) if ((await ready(tab)) === null) return { broken: 'the old worker never took control' };
    for (const tab of tabs) tab.asked.length = 0;
    site.publish(oldBuild, workerFile);
    await tabs[0].page.evaluate(async () => {
      (await navigator.serviceWorker.getRegistration()).update();
    });
    await sleep(40_000);
    const asked = tabs.map((tab) => tab.asked.length);
    const quiet = site.log.filter((e) => e.page && e.t > Date.now() - 15_000).length;
    const result = { ok: Math.max(...asked) <= 2 && quiet === 0, clean: true, asked, inTheLast15Seconds: quiet, end: await state(tabs[1].page) };
    await browser.close();
    await site.close();
    return result;
  },
};

const browser = await type.launch({ headless: true });
console.log(`# ${engine} ${browser.version()}, ${path.basename(oldBuild)}, sw.js: ${workerName}`);
await browser.close();
let bad = 0;
for (const scenario of scenarios) {
  const [what, times] = scenario.split('=');
  const [name, address, latency] = what.split('@');
  const results = [];
  for (let i = 0; i < Number(times); i += 1) {
    const shot = i === 0 ? `${engine}-${path.basename(oldBuild)}-${workerName}-${name}${(address || '').replace(/\W+/g, '-')}-${latency}` : '';
    const result = await todo[name](address, Number(latency), shot).catch((error) => ({ broken: error.message.split('\n')[0] }));
    results.push(result);
    if (i === 0 || !result.ok || !result.clean) console.log(`${what} #${i + 1} ${JSON.stringify(result)}`);
  }
  const good = results.filter((r) => r.ok).length;
  const clean = results.filter((r) => r.clean).length;
  const took = results.map((r) => r.took).filter((t) => t !== null && t !== undefined);
  if (good < results.length) bad += 1;
  console.log(`>> ${engine} | ${workerName} | ${what} | new version ${good} of ${results.length} | nothing left ${clean} of ${results.length} | slowest ${took.length ? Math.max(...took) : '-'} ms`);
}
console.log(`## ${bad} scenarios with something wrong`);
