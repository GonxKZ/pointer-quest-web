import { createRequire } from 'node:module';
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
      alias: [
        { find: '../wasm/pointer_quest_wasm', replacement: fileURLToPath(wasmStub) },
        // The 3D libraries get this copy of three.js from Node. With another one, instanceof fails
        { find: /^three$/, replacement: createRequire(import.meta.url).resolve('three') },
      ],
    },
  }),
);
