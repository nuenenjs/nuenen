import { configDefaults, defineProject } from 'vitest/config';

export default defineProject({
  test: {
    name: 'node',
    include: ['src/**/*.test.ts'],
    exclude: [...configDefaults.exclude, 'src/chromium-only.test.ts'],
    environment: 'node',
  },
});
