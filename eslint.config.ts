import nx from '@nx/eslint-plugin';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
  {
    ignores: [
      'node_modules/**',
      '.oracle/**',
      '**/.claude-plugin/types/**',
      '.claude/worktrees/**',
      'dist/**',
      '.nx/**',
      '.stryker-tmp/**',
      'reports/**',
    ],
  },
  {
    files: [
      '.claude/hooks/**/*.ts',
      'tools/**/*.ts',
      '.claude/mods/*/hooks/**/*.ts',
      '.claude/mods/*/.node-test/*.ts',
      '.commandcode/mods/oracle/*.ts',
      '.claude/skills/control-calculus-browser/scripts/*.ts',
      '.claude/skills/control-calculus-browser/scripts/*.mjs',
      '*.ts',
    ],
    extends: [tseslint.configs.strictTypeChecked],
    languageOptions: {
      parserOptions: {
        projectService: { EXPERIMENTAL_backend: 'tsgo' },
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/consistent-type-assertions': [
        'error',
        { assertionStyle: 'never' },
      ],
      '@typescript-eslint/no-floating-promises': [
        'error',
        {
          allowForKnownSafeCalls: [
            {
              from: 'package',
              name: ['describe', 'it', 'suite', 'test'],
              package: 'node:test',
            },
          ],
        },
      ],
    },
  },
  {
    // The skill's own tsconfig.json is a byte copy of the generator's; the strict one adds noUncheckedIndexedAccess.
    files: [
      '.claude/skills/control-calculus-browser/scripts/*.ts',
      '.claude/skills/control-calculus-browser/scripts/*.mjs',
    ],
    languageOptions: {
      parserOptions: {
        projectService: false,
        project:
          './.claude/skills/control-calculus-browser/scripts/tsconfig.strict.json',
      },
    },
  },
  {
    // The engine's generic `on` overloads expand each hook parameter to a union of every event's hook,
    // which this check walks for each call: minutes per file against 1 s for tsc. Hooks return
    // `Result | Promise<Result>`, never void, so the check cannot fire on them.
    files: ['.claude/mods/*/hooks/**/*.ts'],
    rules: {
      '@typescript-eslint/no-misused-promises': [
        'error',
        { checksVoidReturn: { arguments: false } },
      ],
    },
  },
  {
    files: ['packages/*/**/*.ts'],
    extends: [tseslint.configs.strictTypeChecked, nx.configs['flat/base']],
    languageOptions: {
      parserOptions: {
        projectService: { EXPERIMENTAL_backend: 'tsgo' },
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/consistent-type-assertions': [
        'error',
        { assertionStyle: 'never' },
      ],
      // One row per package of the dependency table in tracker/composition/spec.md.
      '@nx/enforce-module-boundaries': [
        'error',
        {
          depConstraints: [
            { sourceTag: 'pkg:calculus', onlyDependOnLibsWithTags: [] },
            {
              sourceTag: 'pkg:smt',
              onlyDependOnLibsWithTags: ['pkg:calculus'],
            },
            {
              sourceTag: 'pkg:check',
              onlyDependOnLibsWithTags: ['pkg:calculus', 'pkg:smt'],
            },
            {
              sourceTag: 'pkg:interpreter',
              onlyDependOnLibsWithTags: ['pkg:calculus'],
            },
            {
              sourceTag: 'pkg:notation',
              onlyDependOnLibsWithTags: ['pkg:calculus'],
            },
            {
              sourceTag: 'pkg:lang-typescript',
              onlyDependOnLibsWithTags: ['pkg:calculus'],
            },
            {
              sourceTag: 'pkg:cli',
              onlyDependOnLibsWithTags: [
                'pkg:lang-typescript',
                'pkg:check',
                'pkg:interpreter',
              ],
            },
            { sourceTag: 'pkg:contracts', onlyDependOnLibsWithTags: [] },
            {
              sourceTag: 'pkg:testing',
              onlyDependOnLibsWithTags: [
                'pkg:calculus',
                'pkg:lang-typescript',
                'pkg:check',
                'pkg:interpreter',
                'pkg:contracts',
              ],
            },
            { sourceTag: 'pkg:lint', onlyDependOnLibsWithTags: [] },
            {
              sourceTag: 'pkg:lint-calculus',
              onlyDependOnLibsWithTags: ['pkg:lang-typescript', 'pkg:notation'],
            },
          ],
        },
      ],
    },
  },
);
