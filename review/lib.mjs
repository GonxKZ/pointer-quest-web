// A static host whose published version can change, and what a tab says about itself
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

export const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.txt': 'text/plain',
};

export async function host(root, latency = 0) {
  const site = { root, worker: null, log: [] };
  const server = http.createServer(async (request, response) => {
    const { pathname } = new URL(request.url, 'http://x');
    const page = !path.extname(pathname);
    // The old worker asks for the first lessons to keep them. Those are not a tab that loads
    const tab = page && ['document', undefined].includes(request.headers['sec-fetch-dest']);
    const entry = { t: Date.now(), pathname, page: tab, missing: false };
    site.log.push(entry);
    if (latency) await sleep(latency);
    let file = path.join(site.root, page ? 'index.html' : pathname);
    if (pathname === '/sw.js' && site.worker) file = site.worker;
    if (!fs.existsSync(file)) {
      entry.missing = true;
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream' });
    response.end(fs.readFileSync(file));
  });
  // The old worker does nothing on localhost or 127.0.0.1
  await new Promise((ok) => server.listen(0, '127.0.0.2', ok));
  site.url = `http://127.0.0.2:${server.address().port}`;
  site.close = () =>
    new Promise((ok) => {
      server.closeAllConnections();
      server.close(ok);
    });
  site.publish = (folder, worker = null) => {
    site.root = folder;
    site.worker = worker;
    site.log.length = 0;
  };
  site.missing = () => [...new Set(site.log.filter((e) => e.missing).map((e) => e.pathname))];
  return site;
}

export const mainOf = (folder) =>
  fs.readdirSync(`${folder}/static/js`).find((name) => /^main\..*\.js$/.test(name));

/** Runs in the page. */
export const inPage = async () => {
  const main = document.querySelector('main, [role=main]');
  return {
    at: location.href.slice(location.origin.length),
    main: ([...document.scripts].map((s) => s.src).find((s) => /\/main\./.test(s)) || '').split('/').pop(),
    heading: ((main && main.querySelector('h1, h2, h3')) || {}).innerText || '',
    controlled: Boolean(navigator.serviceWorker.controller),
    registrations: (await navigator.serviceWorker.getRegistrations()).map((r) =>
      [r.installing, r.waiting, r.active].map((w) => (w ? w.state : '-')).join(' '),
    ),
    copies: (await caches.keys()).filter((name) => name.startsWith('pointer-quest')).length,
    history: history.length,
    fromMemory: window.fromTheOldVersion === true,
  };
};

export async function until(what, ms, every = 400) {
  const start = Date.now();
  while (Date.now() - start < ms) {
    if (await what()) return Date.now() - start;
    await sleep(every);
  }
  return null;
}
