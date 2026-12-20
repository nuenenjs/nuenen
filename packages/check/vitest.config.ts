import { defineConfig } from 'vitest/config';

// src/solver.test.ts and src/workers-solver.test.ts are Node.js only, left out of the browser project: each starts
// z3, the second inside a Worker, and the z3 adapter is not offered in a browser.
export default defineConfig({
  test: {
    projects: ['./vitest.node.config.ts', './vitest.browser.config.ts'],
  },
});
