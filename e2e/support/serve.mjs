// Serves the compiled application like a static host: node e2e/support/serve.mjs <folder> <port>
// Any page address gets index.html. A file that is missing gets a real 404, so the tests can see it.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';

const [folder, port] = process.argv.slice(2);
const types = {
  '.css': 'text/css',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain',
  '.woff2': 'font/woff2',
};

if (!existsSync(path.join(folder, 'index.html'))) {
  process.stderr.write(`${folder}/index.html does not exist. Run "npm run build" first.\n`);
  process.exit(1);
}

// The list is made here, so no path is ever built from what a request asks for
const files = new Map(
  readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => path.join(entry.parentPath, entry.name))
    .map((file) => [`/${path.relative(folder, file).split(path.sep).join('/')}`, file]),
);

createServer((request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost');
  const file = files.get(path.extname(pathname) ? pathname : '/index.html');
  if (!file) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, {
    'content-type': types[path.extname(file)] ?? 'application/octet-stream',
  });
  response.end(readFileSync(file));
}).listen(Number(port), '127.0.0.1');
