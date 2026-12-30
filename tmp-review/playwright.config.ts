import { defineConfig, devices } from '@playwright/test';

const port = 24175;
const browser = (process.env.BROWSER_NAME ?? 'chromium') as 'chromium' | 'firefox' | 'webkit';
const device = { chromium: 'Desktop Chrome', firefox: 'Desktop Firefox', webkit: 'Desktop Safari' }[browser];
const dev = process.env.DEV === '1';

export default defineConfig({
  testDir: '.',
  outputDir: 'results',
  fullyParallel: true,
  workers: Number(process.env.WORKERS ?? 2),
  timeout: 400_000,
  expect: { timeout: 60_000 },
  reporter: 'list',
  use: {
    ...devices[device],
    baseURL: dev ? 'http://localhost:3000' : `http://127.0.0.1:${port}`,
    serviceWorkers: 'block',
    viewport: { width: 1440, height: 900 },
    colorScheme: 'dark',
    launchOptions:
      browser === 'firefox'
        ? { firefoxUserPrefs: { 'webgl.force-enabled': true, 'webgl.disabled': false } }
        : {},
  },
  webServer: dev
    ? { command: 'npm start', cwd: '..', env: { BROWSER: 'none' }, url: 'http://localhost:3000', timeout: 240_000 }
    : {
        command: `node e2e/support/serve.mjs ${process.env.BUILD ?? 'build'} ${port}`,
        cwd: '..',
        port,
      },
});
