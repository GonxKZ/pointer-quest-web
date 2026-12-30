// node review/real.mjs <chrome|firefox|safari> <old build> <new build> <name=sw.js...>
// The same change of version in the browsers that people have, through WebDriver, and what the Back button brings.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { host, inPage, mainOf, sleep, until } from './lib.mjs';

const [name, oldBuild, newBuild, ...workers] = process.argv.slice(2);
const VERSION = { [mainOf(oldBuild)]: 'OLD', [mainOf(newBuild)]: 'new' };
const port = 4700;
const [program, ...args] = {
  chrome: [path.join(process.env.CHROMEWEBDRIVER ?? '', 'chromedriver'), `--port=${port}`],
  firefox: [path.join(process.env.GECKOWEBDRIVER ?? '', 'geckodriver'), '--port', String(port)],
  safari: ['safaridriver', '-p', String(port)],
}[name];
const wanted = {
  chrome: { browserName: 'chrome', 'goog:chromeOptions': { args: ['--headless=new', '--no-sandbox'] } },
  firefox: { browserName: 'firefox', 'moz:firefoxOptions': { args: ['-headless'] } },
  safari: { browserName: 'safari' },
}[name];

const driver = spawn(program, args, { stdio: 'inherit' });
async function call(method, where, body) {
  const response = await fetch(`http://127.0.0.1:${port}${where}`, {
    method,
    headers: { 'content-type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  const { value } = await response.json();
  if (value?.error) throw new Error(`${value.error}: ${value.message}`.split('\n')[0].slice(0, 160));
  return value;
}
await until(() => call('GET', '/status').then(() => true, () => false), 30_000);
const session = await call('POST', '/session', { capabilities: { alwaysMatch: wanted } });
const id = `/session/${session.sessionId}`;
console.log(`# ${session.capabilities.browserName} ${session.capabilities.browserVersion}, ${path.basename(oldBuild)}`);
await call('POST', `${id}/timeouts`, { script: 20_000, pageLoad: 60_000 });

const go = (address) => call('POST', `${id}/url`, { url: address }).catch((error) => console.log('go:', error.message));
const window_ = (handle) => call('POST', `${id}/window`, { handle });
const run = (fn, ...values) =>
  call('POST', `${id}/execute/async`, {
    script: `const done = arguments[arguments.length - 1]; Promise.resolve((${fn})(...Array.prototype.slice.call(arguments, 0, -1))).then(done, (e) => done({ failed: String(e) }));`,
    args: values,
  }).catch((error) => ({ failed: error.message }));
const state = async () => {
  const s = await run(inPage);
  return s && { ...s, main: VERSION[s.main] ?? s.main };
};
const isNew = async () => {
  const s = await state();
  return s?.main === 'new' && s.heading !== '';
};
const ready = () =>
  until(async () => (await run(async () => Boolean(navigator.serviceWorker.controller) && Boolean(await caches.match('/lessons/5')))) === true, 60_000);
const shot = async (file) => {
  const png = await call('GET', `${id}/screenshot`).catch(() => null);
  if (png) fs.writeFileSync(`review/shots/${name}-${file}.png`, Buffer.from(png, 'base64'));
};
fs.mkdirSync('review/shots', { recursive: true });
const say = (label, value) => console.log(`${label.padEnd(46)} ${typeof value === 'string' ? value : JSON.stringify(value)}`);

for (const pair of workers) {
  const [label, worker] = pair.split('=');
  console.log(`\n## sw.js: ${label}`);
  const site = await host(oldBuild, 30);

  // Two tabs that are open when the new version comes
  const first = await call('GET', `${id}/window`);
  await go(`${site.url}/progress`);
  await go(`${site.url}/lessons/1#main-content`);
  if ((await ready()) === null) {
    say('the old worker never took control', await state());
    say('what the page can use', await run(() => ({ worker: 'serviceWorker' in navigator, secure: isSecureContext, copies: 'caches' in window })));
  }
  await run(() => { window.fromTheOldVersion = true; });
  say('before | opened with a fragment', await state());
  const { handle: second } = await call('POST', `${id}/window/new`, { type: 'tab' });
  await window_(second);
  await go(`${site.url}/lessons/2`);
  await ready();
  await run(() => { window.fromTheOldVersion = true; document.querySelector('a.skip-link[href="#main-content"]').click(); });
  await sleep(1_000);
  say('before | the skip link wrote it', await state());

  site.publish(newBuild, worker);
  await run(async () => { (await navigator.serviceWorker.getRegistration()).update(); });
  for (const [what, handle] of [['the skip link wrote it', second], ['opened with a fragment', first]]) {
    await window_(handle);
    const took = await until(isNew, 30_000);
    await sleep(2_000);
    say(`after  | ${what}`, { ...(await state()), took });
  }
  await shot(`${label}-fragment`);

  // The page before is the old one, with the fragment. Does it come back from the memory of the browser?
  await call('POST', `${id}/back`, {}).catch((error) => console.log('back:', error.message));
  await until(async () => (await state()).heading, 20_000);
  await sleep(2_000);
  say('Back, from the one with a fragment', await state());
  await run(() => { history.pushState({}, '', '/lessons/12'); dispatchEvent(new PopStateEvent('popstate', { state: {} })); });
  await sleep(8_000);
  say('and on to /lessons/12', { ...(await state()), wrong: await run(() => /Something went wrong/i.test(document.body.innerText)) });
  await window_(second);
  await call('DELETE', `${id}/window`);
  await window_(first);

  // Somebody who had the site, with no tab of it open, comes back through a link with a fragment
  const other = await host(oldBuild, 30);
  await go(`${other.url}/`);
  await ready();
  await sleep(1_500);
  await go('about:blank');
  await sleep(3_000);
  other.publish(newBuild, worker);
  await go(`${other.url}/lessons/1#main-content`);
  const took = await until(isNew, 30_000);
  await sleep(2_000);
  say('comes back | /lessons/1#main-content', { ...(await state()), took, pages: other.log.filter((e) => e.page).map((e) => e.pathname), missing: other.missing() });
  await shot(`${label}-comeback`);
  await go('about:blank');
  await site.close();
  await other.close();
}
await call('DELETE', id).catch(() => {});
driver.kill();
