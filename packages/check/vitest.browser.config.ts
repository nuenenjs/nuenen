import { playwright } from '@vitest/browser-playwright';
import { configDefaults, defineProject } from 'vitest/config';

export default defineProject({
  test: {
    name: 'browser',
    include: ['src/**/*.test.ts'],
    // Node.js only: src/solver.test.ts and src/workers-solver.test.ts start z3, the second inside a Worker, and the
    // z3 adapter is not offered in a browser. The browser runs the refusal a solver that fails to load gives, in
    // src/skeleton.test.ts, and the Web Worker path in src/workers.test.ts.
    exclude: [
      ...configDefaults.exclude,
      'src/solver.test.ts',
      'src/workers-solver.test.ts',
    ],
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: 'chromium' }],
    },
  },
});
