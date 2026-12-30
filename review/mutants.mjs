// node review/mutants.mjs <part>/<parts>: breaks the built site in one way at a time and runs the tests of the branch
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

const [part, parts] = process.argv[2].split('/').map(Number);
const good = { sw: fs.readFileSync('build/sw.js', 'utf8'), index: fs.readFileSync('build/index.html', 'utf8') };
const once = (text, from, to) => {
  if (text.split(from).length !== 2) throw new Error(`not once: ${from}`);
  return text.replace(from, () => to);
};
const sw = (from, to) => ({ sw: once(good.sw, from, to) });
const page = (script) => ({ index: once(good.index, '</head>', `<script>${script}</script></head>`) });
const mutants = {
  'nothing broken': {},
  'the worker of 320bd03': { sw: fs.readFileSync('sites/before-sw.js', 'utf8') },
  'every tab to /': sw("page.url.split('#')[0]", "'/'"),
  'the address without its last part': sw("page.url.split('#')[0]", "page.url.split('/').slice(0, -1).join('/')"),
  'only one tab': sw("of await self.clients.matchAll({ type: 'window' })", "of (await self.clients.matchAll({ type: 'window' })).slice(0, 1)"),
  'only the last tab': sw("of await self.clients.matchAll({ type: 'window' })", "of (await self.clients.matchAll({ type: 'window' })).slice(-1)"),
  'no tab': sw("    page.navigate(page.url.split('#')[0]);\n", ''),
  'no unregister': sw('  await self.registration.unregister();\n', ''),
  'the copies stay': sw('  await Promise.all(names.map((name) => caches.delete(name)));\n', ''),
  'the copies of others go too': sw(".filter((name) => name.startsWith('pointer-quest-'))", ''),
  'waits for the old one': sw('() => self.skipWaiting()', '() => {}'),
  'no sw.js': { sw: null },
  'the old sw.js': { sw: fs.readFileSync('e2e/fixtures/old-service-worker.js', 'utf8') },
  'a page that registers it': page("navigator.serviceWorker.register('/sw.js')"),
  'a page that loads once more': page('if (!sessionStorage.again) { sessionStorage.again = 1; location.reload(); }'),
  'a page that cancels the offer': page("addEventListener('beforeinstallprompt', (e) => e.preventDefault())"),
};
const names = Object.keys(mutants).filter((_, i) => i % parts === part - 1);
for (const name of names) {
  const broken = { ...good, ...mutants[name] };
  if (broken.sw === null) fs.rmSync('build/sw.js');
  else fs.writeFileSync('build/sw.js', broken.sw);
  fs.writeFileSync('build/index.html', broken.index);
  const run = spawnSync('npx', ['playwright', 'test', 'service-worker.spec.ts', '--reporter=list', '--trace=off'], { encoding: 'utf8' });
  const lines = `${run.stdout}${run.stderr}`.split('\n').map((line) => line.replace(/\u001b\[[0-9;]*m/g, ''));
  console.log(`>> ${name}: exit ${run.status}`);
  console.log([...new Set(lines.filter((l) => /^\s+(✓|✘)|^\s+Error:|^\s+(Expected|Received)|^\s+[-+] {2}|^\s+\d+ (passed|failed)/.test(l)))].slice(0, 16).join('\n'));
  fs.writeFileSync('build/sw.js', good.sw);
  fs.writeFileSync('build/index.html', good.index);
}
