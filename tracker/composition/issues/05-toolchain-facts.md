# Toolchain facts

Type: research
Status: resolved
Blocked by:

## Question

What are the current and pre-release versions, and what supports what? TypeScript 7.x and its pre-releases, and
whether typescript-eslint supports them; ESLint's current and next major; Vitest's `bench` fixture and Browser Mode
against `node:test`, `node:assert/strict` and `node:bench`, including whether the Node.js built-ins can run in a
browser; StrykerJS's Vitest runner against lz-node-test's `node:test` runner, plugins and mutators, and how lz-gardener
and lz-oop set them up. Facts only: the decision waits for the packages.

## Answer

Researched 2026-11-22; report with sources: `.scratch/research/toolchain-facts.md` (git-ignored). Measured unless
marked.

- **TypeScript**: `latest` is 7.0.2, whose compiler API is only `unstable/*`; 7.1.0-beta (2026-10-20) drops the
  `unstable/` prefix; nightlies are under `next`. typescript-eslint 8.73.0 peers `typescript >=4.8.4 <6.1.0`, so
  TypeScript 7 cannot be its main compiler; its experimental `tsgo` backend needs TypeScript 6 plus
  `@typescript/native` 7.1 beta or later. That backend is how the workspace uses TypeScript 7.1 for linting (below).
- **ESLint**: `latest` 10.15.0 (the workspace has 10.13.0); no 11.x; the `next` tag is a stale 10.0.0-rc.2.
- **Vitest** 5.1.1: the `bench` fixture is experimental; Browser Mode needs a provider plus Playwright; `@nx/vitest`
  infers targets. StrykerJS's documentation says its Vitest runner does not support Browser Mode; superseded by
  Lars's correction below.
- **Node.js built-ins**: `node:test` and `node:assert/strict` are stable; `node:bench` arrived in Node.js 26.9.0,
  experimental behind `--experimental-bench`, absent on the workspace's 24.22.0; Node.js 26 is LTS since 2026-10-28.
  No browser runner for the `node:test` API was found (a negative search).
- **lz-node-test**: none of its six packages is on npm (E404); they are private at 0.0.0 without tags. lz-gardener and
  lz-oop pin a checkout and point StrykerJS at it with an `LZ_NODE_TEST_RUNNER` environment variable.

Corrections from Lars, 2026-11-22: "StrykerJS _can_ mutation-test under Vitest Browser Mode despite what its outdated
docs say. The <sandbox>/stryker-playwright-runner repo has verified this." And on `node:bench`:
"`node:bench` needs Node.js 26.9 or later: Accept updating to and requiring Node.js 26" (the part before the colon
quotes Claude's report). Then: "I'm happy to set Node.js 26 as the minimum officially supported version to reduce
complexity, maintenance, and CI usage." So the workspace requires Node.js 26, and the line above on StrykerJS's
Vitest runner reflects only its documentation. Checked 2026-11-22 (measured): typescript-eslint's pre-release tags are
`canary` 8.73.1-alpha.11, which still peers `typescript >=4.8.4 <6.1.0`, and a stale `rc-v8`; no pre-release supports
TypeScript 7. The GitHub repositories, checked the same day (measured): typescript-eslint has no `next`, `dev` or
`v9` branch; its TypeScript 7 work is the tracking issue #10940, and the PR that adds
`projectService.EXPERIMENTAL_backend` for TypeScript 7.1's native API (#12803) shipped in 8.73.0, whose `main` still
peers `typescript <6.1.0`. ESLint's `next` branch is 10.0.0-rc.2 from January 2026, 550 commits behind `main`; v11 is
only planned (issues tagged for it), with no branch.

Lars, 2026-11-22, on that backend: "This is what I was referring to. Use it." Done the same day (measured):
typescript-eslint 8.73.0 with `projectService: { EXPERIMENTAL_backend: 'tsgo' }`, TypeScript 6.0.3 kept as the
classic compiler it requires, and TypeScript 7.1.0-beta installed as `@typescript/native`. The `typecheck` target runs
the 7.1 beta's `tsc` by path, because both packages install a `tsc` bin. Lint and typecheck pass; a control file still
got `no-floating-promises` and `require-await` errors under the backend, and an explicitly requested backend throws
rather than falling back to classic TypeScript (typescript-eslint's `resolveBackend` at v8.73.0).

For the later toolchain decision (Claude's reading): browser testing is the one thing that speaks for Vitest, and
with Lars's correction mutation testing can follow the tests into the browser.
