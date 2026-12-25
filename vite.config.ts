import { defineConfig } from 'vitest/config';
import preact from '@preact/preset-vite';

export default defineConfig({
  base: './',
  plugins: [preact()],
  build: { target: 'es2022' },
  test: { include: ['tests/**/*.test.ts'], testTimeout: 300000 },
});
