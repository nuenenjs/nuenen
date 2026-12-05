import { playwright } from '@vitest/browser-playwright';
import { configDefaults, defineProject } from 'vitest/config';

export default defineProject({
  test: {
    name: 'browser',
    include: ['src/**/*.test.ts'],
    // The z3 adapter runs in Node.js only: z3 in a browser needs a cross-origin-isolated page, and each
    // file that starts z3 pays its start-up, so every solver test lives in this one Node.js-only file.
    exclude: [...configDefaults.exclude, 'src/z3-adapter.test.ts'],
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: 'chromium' }],
    },
  },
});
