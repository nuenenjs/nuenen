import { defineConfig } from 'vitest/config';

// src/z3-adapter.test.ts is Node.js only, left out of the browser project: it starts z3, and z3 in a browser needs a
// cross-origin-isolated page.

export default defineConfig({
  test: {
    projects: ['./vitest.node.config.ts', './vitest.browser.config.ts'],
  },
});
