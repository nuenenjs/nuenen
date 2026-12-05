import { defineConfig } from 'vitest/config';

// src/solver.test.ts is Node.js only, left out of the browser project: it starts z3, and the z3 adapter is not
// offered in a browser.
export default defineConfig({
  test: {
    projects: ['./vitest.node.config.ts', './vitest.browser.config.ts'],
  },
});
