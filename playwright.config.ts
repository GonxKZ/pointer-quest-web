import { defineConfig, devices } from '@playwright/test';

const port = 24173;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  // The scenes are drawn by the processor when there is no graphics card, as in the CI
  timeout: 120_000,
  expect: { timeout: 30_000 },
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: `http://127.0.0.1:${port}`,
    // It would reload the page on the first visit and could answer with files of another build
    serviceWorkers: 'block',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: `node e2e/support/serve.mjs build ${port}`,
    port,
  },
});
