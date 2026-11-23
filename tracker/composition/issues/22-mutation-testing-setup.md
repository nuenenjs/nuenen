# Mutation-testing setup

Type: prototype
Status: resolved
Resolved: Claude, 2026-11-23. The spike ran StrykerJS under both Vitest projects that ticket 21, "Test runner, browser
testing and benchmarks" chose.
Blocked by: 21

## Question

StrykerJS mutation-tests under Vitest Browser Mode (Lars, against its docs; his `stryker-playwright-runner`
repository verified it), and lz-node-test provides a runner for `node:test`. Given the test runner chosen, how is
StrykerJS set up for the packages: runner, plugins, mutators, the `mutate` target in Nx, and its run time on a spike
package?

## Answer

**Spike.** `.scratch/spikes/22-stryker/` (git-ignored) copies the test-runner spike: a `bigint` integer square root
and its Vitest test file. It adds `@stryker-mutator/core` 10.1.1 and `@stryker-mutator/vitest-runner` 10.1.1.
Measured on Node.js 26.13.0 in a shared-lock slot, concurrency 2:

| Run                                            | Mutants | Killed | Timed out | Survived | Score  | Stryker time |
| ---------------------------------------------- | ------- | ------ | --------- | -------- | ------ | ------------ |
| Vitest, Node.js config                         | 27      | 18     | 7         | 2        | 92.59% | 18 s         |
| Vitest, Browser Mode config, headless Chromium | 27      | 18     | 7         | 2        | 92.59% | 21 s         |

That the Browser Mode run executed its tests in Chromium is not confirmed directly. Stryker's runner takes the Vitest
config file, and the debug log of a rerun shows Vitest's worker building a browser project from it, but that rerun
stopped on a debug-logging error before any test ran. Confirm it at the first real setup by checking the run's log
for the browser launch.

- The 7 timeouts are mutants that make a loop run forever, such as halving where the code doubles. Stryker counts a
  timeout as detected.
- One survivor is equivalent. `while (step > 1n)` mutated to `step >= 1n` runs one more pass with `step` at `0n`,
  which changes nothing.
- The other survivor is a gap in the test. Emptying the `RangeError` message survives, because the test checks the
  error's class and not its message.

**Setup for the packages:**

- Runner: `@stryker-mutator/vitest-runner`, with the core at the same version. The `tooling` project, which keeps
  `node:test`, uses lz-node-test's runner instead. That runner is pinned from a checkout, per ticket 05, "Toolchain facts".
- One Vitest config file per environment. The runner takes a `configFile` and no project name (its option schema at
  v10.1.1, read in the local `stryker-js` clone). So a package has `vitest.node.config.ts` and
  `vitest.browser.config.ts` beside the config that holds both projects.
- Mutation runs use the Node.js config. A package whose code differs in a browser also runs the browser config.
  Browser runs are heavy on this machine and take a slot of the shared lock.
- Mutators: Stryker's defaults. The spike needed no plugin beyond the runner.
- Nx: a `mutate` target per package that runs `stryker run` with the package's config. It is never cached, because
  a score depends on the tests as much as the code. It runs once per checkpoint, not on every commit, per Lars's
  mutation-testing skill (`lars-mutation-testing`).
- Run time: about 0.7 s a mutant in Node.js and 0.8 s in the browser for this file, at concurrency 2.

**Not measured:** a package with several files, Stryker's incremental mode, and concurrency above 2.
`stryker-playwright-runner` is not cloned on this machine, so the spike tested Lars's claim with StrykerJS's own
Vitest runner.
