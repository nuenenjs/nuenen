---
id: T002
title: Set up the package workspace with the first calculus package
wave: 1
deps: [T001]
status: done
agent: build_T002
base: 73080319e634b7b65f06d370d251b435a1af8ca5
worktree: null
task_branch: null
files:
  - package.json
  - package-lock.json
  - nx.json
  - eslint.config.ts
  - project.json
  - tsconfig.json
  - .gitignore
  - .prettierignore
  - AGENTS.md
  - packages/calculus
  - packages/calculus/src/skip.test.ts
---

# T002 — Set up the package workspace with the first calculus package

## Context

The repository has no product code yet: its one Nx project is the root `tooling`, whose `lint` ignores the packages folder and whose root tsconfig does not include it. The decided setup comes with the first package, `@nuenen/calculus`: npm workspaces, a first-party Nx generator tried first with a hand-written project as the fallback, one tag per package, `@nx/enforce-module-boundaries` with the design spec's dependency table (docs-audit row 4, fix-code), a `typecheck` on the 7.1 beta compiler as `tooling` has, and two test targets over one Vitest suite, `test` for the Node.js project and `test-browser` for the Browser Mode project on Playwright's headless Chromium (`.project/SYNTHESIS.md`, Workspace setup with the first package and Package test targets). The package's first behaviour is the smallest one: the weakest precondition of `skip`. Browser Mode runs are heavy and go to CI (AGENTS.md, Nx workspace), so this task builds the `test-browser` target and T005's first pushed check run is the first Browser Mode run; this task proves the workspace and the Node.js project locally.

## Approach

- Run the `nx-generate` skill's dry run for the first-party generator that creates a package, adding the plugin that owns it at the workspace's Nx version (24.0.6, exact), and trim the output to the workspace's ways: type stripping, `noEmit`, no build target, no casts. Record the dry run and what was trimmed in Log. If the output cannot be trimmed to fit, write project.json and the configs by hand, the decided fallback.
- Add npm `workspaces` for the packages folder to the root package.json, and pin `vitest` 5.1.1, `@vitest/browser-playwright` 5.1.1 and `playwright` 1.65.1 exactly in the root devDependencies; Vite arrives as Vitest's peer and gets no line of its own. On a Windows on ARM64 machine Playwright runs the x64 headless Chromium (build 1255); a fresh machine installs it with `node node_modules/playwright/cli.js install chromium-headless-shell`.
- Tag the project `pkg:calculus`. In eslint.config.ts add a block for the packages folder so that `@nx/eslint`'s plugin infers each package's `lint`, and turn on `@nx/enforce-module-boundaries` with one depConstraints row per package of the Dependencies table in `tracker/composition/spec.md`, eleven rows, written now although seven packages do not exist yet: `calculus` depends on nothing, `smt` on `calculus`, `check` on `calculus` and `smt`, `interpreter` on `calculus`, `notation` on `calculus`, `lang-typescript` on `calculus`, `cli` on `lang-typescript`, `check` and `interpreter`, `contracts` on nothing, `testing` on `calculus`, `lang-typescript`, `check`, `interpreter` and `contracts`, `lint` on nothing, and `lint-calculus` on `lang-typescript` and `notation` (ROADMAP's workspace setup names that last row). Each row's `sourceTag` is the package's `pkg:` tag and its `onlyDependOnLibsWithTags` lists the `pkg:` tags of the packages it depends on. Keep the root `tooling` lint ignoring the packages folder.
- Give the package its own tsconfig over the root compiler options and a `typecheck` target on `node_modules/@typescript/native/bin/tsc`, as `tooling` has. Cache `test` and `test-browser` with explicit inputs: the package's files, the named inputs in nx.json, and an `externalDependencies` entry for `vitest`, `vite`, `@vitest/browser-playwright`, `playwright` and every package the tests load.
- Add `test-browser` to the `npm run check` target list and the packages folder to the `overlap` command in project.json, and update AGENTS.md's Nx section in the same change: the packages folder, the two test targets, the Chromium install, and that `test-browser` runs in CI.
- Build it test-first through the lz-tdd skills (`lz-tdd:lz-red`, `lz-tdd:lz-tpp`, `lz-tdd:lz-refactor`), one test per cycle, and append a cycle log (the test, the transformation, the refactoring) to this file's Log.
- Tests drive the package through its public entry point and assert what a user of it observes, never an internal structure or a private function (`tracker/first-slice/spec.md`, Testing Decisions).
- Erasable-syntax TypeScript under the workspace's strict tsconfig and ESLint rules: no `as` casts, no `any`, no non-null `!`, lowerCamelCase constants; browser-capable sources use no Node.js globals, and `check` reads and writes no files.
- Run Nx as `npm exec -- nx`; never pass `--skip-nx-cache` or set `NX_DAEMON=false`. Red-green cycles and the Verify run the package's `test`, `typecheck` and `lint` locally; `test-browser` and `mutate` are heavy runs that go to CI (AGENTS.md, Nx workspace), so never run them locally.
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses in files or commit messages. Oracle firewall: never read, list, glob or search the git-ignored store; scope every search to the folder you mean.

## Interface contract

- Package layout (T002 sets it): each package is `packages/<name>/`, holding package.json (name `@nuenen/<name>`, version 0.0.0, `"type": "module"`, `"license": "MIT"`, `engines.node` set to `>=26.0.0`, keywords `dijkstra`, `weakest-precondition` and `predicate-transformer`, and `exports` mapping `.` to its entry point), project.json (one tag `pkg:<name>`, targets `typecheck`, `test` and `test-browser`, with `lint` inferred by `@nx/eslint`), tsconfig.json, vitest.config.ts holding the Node.js project and the Browser Mode project, vitest.node.config.ts and vitest.browser.config.ts with one project each, README.md whose first line names Edsger W. Dijkstra, and its sources and `*.test.ts` files under src, with src/index.ts as the only entry point.
- `@nuenen/calculus` core (T002 starts it, T007 completes it): `variable(name: string)`, `integer(value: bigint)`, `bool(value: boolean)`, `add`, `subtract`, `multiply`, `negate`, `equal`, `notEqual`, `less`, `atMost`, `greater`, `atLeast`, `and`, `or`, `not` and `implies` build immutable `Expression` values (T002 needs only `variable`, `integer` and `equal`); `skip()` (T002), `assign(targets: readonly string[], values: readonly Expression[])` for concurrent assignment and `compose(...statements: readonly Statement[])` (T007) build immutable `Statement` values; `wlp(statement: Statement, predicate: Expression): Expression` and `wp(statement: Statement, predicate: Expression): Expression` (T002 for `skip`, T007 for assignment and composition); `substitute(expression: Expression, mapping: ReadonlyMap<string, Expression>): Expression` replaces free names without capture (T007).

## Intent coverage

- SC3

## Acceptance criteria

1. (SC3) `npm exec -- nx show project calculus` lists `typecheck`, `lint`, `test` and `test-browser`, and the project carries the one tag `pkg:calculus`.
2. `packages/calculus/src/skip.test.ts` shows that `wp(skip(), equal(variable('x'), integer(0n)))` and the matching `wlp` call return the postcondition unchanged, and it passes in `calculus:test`; it is browser-capable, so T005's first pushed run is its Browser Mode result.
3. eslint.config.ts turns on `@nx/enforce-module-boundaries` for the packages folder with one depConstraints row per package of the design spec's dependency table (docs-audit row 4), and the root `tooling` lint still ignores the packages folder.
4. The `npm run check` script's target list holds `test-browser`, the `overlap` command scans the packages folder, and AGENTS.md's Nx section states the layout, the two test targets and that `test-browser` runs in CI.
5. The root package.json names every added tool at an exact version (`vitest` 5.1.1, `@vitest/browser-playwright` 5.1.1, `playwright` 1.65.1, and any `@nx/` plugin at 24.0.6), and `packages/calculus` follows the package layout contract.

## Verify

```bash
ls packages/calculus/src/skip.test.ts && npm ci && npm exec -- nx run-many -t typecheck lint test -p calculus && npm exec -- nx show project calculus --json | rg -q '"test-browser"' && rg -q 'enforce-module-boundaries' eslint.config.ts && test "$(rg -o "sourceTag: '[^']+'" eslint.config.ts | sort -u | wc -l)" -eq 11 && rg -q "sourceTag: 'pkg:lint-calculus'" eslint.config.ts && rg -q "'pkg:notation'" eslint.config.ts && rg -q '"check": ".*test-browser' package.json && rg -q '"vitest": "5\.1\.1"' package.json && rg -q '"@vitest/browser-playwright": "5\.1\.1"' package.json && rg -q '"playwright": "1\.65\.1"' package.json && ! rg -q '"@nx/[a-z-]+": "[~^]' package.json
```

Heavy: no

## Log

- 2026-11-30 — created by planner
- 2026-11-30 — revised by planner: the Browser Mode run and its record moved to T005's first pushed run (heavy runs go to CI); Verify checks the `check` target list and the exact versions (plan panel F6)
- 2026-11-30 — revised by orchestrator for plan panel F3 (second run): all eleven depConstraints rows of the design spec's table, `lint-calculus` naming `notation`, with a Verify that counts them
- 2026-11-30 — coder (build_T002): ready. Verify exit 0 in the serial checkout (measured; `npm ci` first failed with EPERM while the Nx daemon held its native module, passed after `nx daemon --stop`).
  - Generator dry run: `@nx/js:library` (owned by `@nx/js` 24.0.6, already in the lockfile as a transitive dependency). `nx g @nx/js:library packages/calculus --bundler=none --unitTestRunner=none --linter=eslint --dry-run` listed: UPDATE package.json, CREATE packages/calculus/{tsconfig.lib.json, tsconfig.json, src/index.ts, src/lib/calculus.ts, README.md, project.json, eslint.config.mjs}, CREATE eslint.config.mjs (root), UPDATE tsconfig.json. With `--unitTestRunner=vitest` it refuses `--dry-run` ("This generator does not support --dry-run") and needs `@nx/vitest`. The file contents came from running the generator against an in-memory Nx tree (nothing written).
  - Why the hand-written fallback: the output does not trim to the workspace's ways. It adds a second root ESLint config (`eslint.config.mjs` importing itself) beside `eslint.config.ts`, a per-package ESLint config, a package tsconfig with `module: commonjs` plus a `tsconfig.lib.json` that emits declarations to `dist/out-tsc`, a `paths` entry in the root tsconfig, `@eslint/js ^9.8.0` and `@swc/helpers ~0.5.18` as ranges (ESLint here is 10), and a sample `src/lib/calculus.ts`; per the generator source at 24.0.6 it also deletes the package's `package.json` when the workspace has no `tsconfig.base.json`. Trimmed, only the project.json skeleton remained (`name`, `$schema`, `sourceRoot`, `projectType`), which the hand-written project.json keeps. No `@nx/` plugin was added, so `@nx/js` and `@nx/vitest` are not in package.json.
  - Set up: npm `workspaces: ["packages/*"]`; `vitest` 5.1.1, `@vitest/browser-playwright` 5.1.1, `playwright` 1.65.1 exact (Vite resolved to 8.4.0 as Vitest's peer, not the 8.3.8 SYNTHESIS measured); `packages/calculus` per the layout contract (tsconfig over the root options with `types: []` and `lib` `es2025` + `dom`, so sources get no Node.js globals); `typecheck` on the 7.1 beta `tsc`; `test` and `test-browser` written out as run-commands (`vitest run --config vitest.node.config.ts` / `vitest.browser.config.ts`), cached with `default` plus `externalDependencies` vitest, vite, `@vitest/browser-playwright`, playwright; `lint` inferred by `@nx/eslint` from a new `packages/*/**/*.ts` block in eslint.config.ts with `strictTypeChecked`, `consistent-type-assertions: never`, `nx.configs['flat/base']` (passing the plugin object directly fails `tooling:typecheck`: its `configs` typing does not fit ESLint's `Plugin`) and `@nx/enforce-module-boundaries` with the eleven rows; `@nx/eslint-plugin` added to nx.json's `eslintConfig` external dependencies; `test-browser` in `npm run check`; `packages` in the `overlap` command; AGENTS.md's Nx section. `tooling`'s lint still ignores `packages/`; `tooling` typecheck, lint and test pass (measured).
  - For the reviewer: `nx show project calculus` lists five tags, `pkg:calculus` plus `npm:public`, `npm:dijkstra`, `npm:weakest-precondition` and `npm:predicate-transformer`, which Nx 24.0.6 derives from package.json (`getTagsFromPackageJson`, no opt-out) because the contract requires the keywords and a non-private package. project.json carries the one tag `pkg:calculus`. Also inferred: `nx-release-publish`.
  - Seen once: after the eslint.config.ts change, the running Nx daemon kept an ESLint plugin result without `lint` for `calculus` (the plugin's hash for a package does not include the root ESLint config); `nx daemon --stop` fixed it. A fresh checkout is not affected (inferred).
  - Not run: `test-browser` (heavy, CI), `mutate`, full `npm run check`, and the throwaway forbidden-import check (SC3 shows it once `check` exists). `node tools/source-overlap.ts packages AGENTS.md` and `nx format:check --all` exit 0 (measured).
  - Cycle log (lz-red, lz-tpp and lz-refactor loaded before cycle 1; a copy is in the session scratchpad):
    - 1 | skip > has the postcondition as its weakest precondition | red: `Tests  1 failed (1)` / `Error: not implemented: variable(x)` | green: (constant -> scalar): the builders return frozen values from their arguments, `wp` returns its predicate argument | refactor: none
    - 2 | skip > has the postcondition as its weakest liberal precondition | red: `Tests  1 failed | 1 passed (2)` / `Error: not implemented: wlp(skip, equal)` | green: (constant -> scalar): `wlp` returns its predicate argument | refactor: none; the two tests' shared two-line arrangement stays inline for reading, and the matching `wp`/`wlp` bodies part ways in T007
- 2026-11-30 — orchestrator Verify (sidecar gsd-path-verify/task-t002-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      37ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  npm notice run npx
  npm notice run nx show project calculus --json
  ```
