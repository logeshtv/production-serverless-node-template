import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/e2e/**/*.test.ts'],
    environment: 'node',
    restoreMocks: true,
    clearMocks: true,
    testTimeout: 20000
  }
});
