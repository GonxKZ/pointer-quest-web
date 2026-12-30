import { fileURLToPath } from 'node:url';

import { main } from './lib/main.mjs';

process.exitCode = await main(process.argv.slice(2), {
  root: fileURLToPath(new URL('../../', import.meta.url)),
  write: (line) => console.log(line),
  annotate: process.env.GITHUB_ACTIONS === 'true',
});
