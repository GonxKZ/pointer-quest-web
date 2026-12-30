import { fileURLToPath } from 'node:url';
import { defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config.ts';

const wasmStub = new URL('./src/__tests__/stubs/pointer_quest_wasm.ts', import.meta.url);

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'jsdom',
      globals: true,
      include: ['src/**/*.test.{ts,tsx}'],
      setupFiles: 'src/setupTests.ts',
      testTimeout: 20_000,
      alias: { '../wasm/pointer_quest_wasm': fileURLToPath(wasmStub) },
    },
  }),
);
