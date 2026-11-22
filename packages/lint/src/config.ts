import type { Linter } from 'eslint';
import { singleExitPerFunction } from './single-exit.ts';
import { singleExitPerLoop } from './single-loop-exit.ts';

export const rules = {
  'single-exit-per-function': singleExitPerFunction,
  'single-exit-per-loop': singleExitPerLoop,
} as const;

/**
 * The shared config, in two halves.
 *
 * `recommended` enables NOTHING that rejects ordinary code, and in particular it does not enable the two structured
 * rules. That is a deliberate default rather than an oversight: mainstream presets encourage `prefer-early-return` and
 * permit `break`, so a structured rule enabled by default would be turned off by every user on their first run and the
 * package would be judged by that. It also means adopting this package changes no existing build.
 *
 * `strict` turns the two structured rules on, for a team that wants derivable functions and loops. It is a separate
 * array rather than a flag, so it is visible in an `eslint.config.ts` where a reviewer can see which is in force.
 */
export const recommended: readonly Linter.Config[] = [
  {
    plugins: {
      structured: {
        rules: {
          'single-exit-per-function': singleExitPerFunction,
          'single-exit-per-loop': singleExitPerLoop,
        },
      },
    },
    rules: {},
  },
];

export const strict: readonly Linter.Config[] = [
  ...recommended,
  {
    rules: {
      'structured/single-exit-per-function': 'error',
      'structured/single-exit-per-loop': 'error',
    },
  },
];
