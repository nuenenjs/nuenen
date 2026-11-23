# Test runner, browser testing and benchmarks

Type: prototype
Status: resolved
Resolved: Claude, 2026-11-23, by Lars's standing preference as the map's Notes summarise it: the Node.js built-ins
unless something speaks for Vitest, for example Vitest Browser Mode. The spike shows that browser testing speaks for
Vitest.
Blocked by:

## Question

The packages run in Node.js 26 and in browsers. Lars's standing preference is the Node.js built-ins (`node:test`,
`node:assert/strict`, `node:bench`) unless something speaks for Vitest and its `bench` fixture, for example Vitest
Browser Mode. Which test runner, browser-testing setup and benchmark tool should the packages use, measured in a
spike in this workspace on Node.js 26 and the TypeScript 7.1 beta toolchain?

## Answer

**Decision:**

- The packages test with Vitest 5. One test file runs in two Vitest projects, one in Node.js and one in Vitest
  Browser Mode with Playwright's headless Chromium.
- Benchmarks use Vitest's `bench` fixture.
- A timing limit asserted inside a test uses `node:bench`'s `createRunner()`.
- The `tooling` project keeps `node:test`, because a repository keeps the test setup it already has.

**Spike.** `.scratch/spikes/21-test-runner/` (git-ignored) pins `vitest` 5.1.1, `@vitest/browser-playwright` 5.1.1
and `playwright` 1.65.1. The code under test is a `bigint` integer square root. The test checks the root's bracket for
0 to 2000 and the refusal of a negative argument. Measured on Node.js 26.13.0, on a machine shared with other
sessions:

| Run                                         | Wall time, 2 or 3 runs  | Result         |
| ------------------------------------------- | ----------------------- | -------------- |
| `node --test` (node:test)                   | 0.27 to 0.44 s          | 2 tests pass   |
| Vitest, Node.js project                     | 0.50 to 0.57 s          | 3 tests pass   |
| Vitest, browser project (headless Chromium) | 17.1 s cold, 7.9 s warm | 3 tests pass   |
| `node --experimental-bench --bench <file>`  | runs                    | rates reported |

- The Vitest file has a third test that only logs where it runs, so the two Node.js rows run the same two checks.
- Vitest costs 0.06 to 0.30 s more than `node:test` in Node.js. The cost buys the same file running in a real browser with no
  second runner.
- The first browser run failed because Playwright's headless Chromium was not installed. A workspace setup needs this
  step, which fixed it:

  ```sh
  node node_modules/playwright/cli.js install chromium-headless-shell
  ```

- `node:bench` needs `--experimental-bench`. A file run with `--bench` must not call `run()` itself. Pass
  `samples: 300` explicitly.
- A browser run is a heavy run on this machine, so it takes a slot of the shared lock.

**Why not the built-ins alone.** `node:test` does not run in a browser. The packages promise browser support, and
`lang-typescript`, `calculus` and the interpreter must be shown to work there. Two runners would mean two test styles for one
package.

**Not measured:**

- Type checking with the TypeScript 7.1 beta was not run in the spike, because Vitest strips types. The workspace's
  `typecheck` target covers that.
- This spike's run did not print its user agent. The same setup in the solver spike (ticket 23, "The solver in a
  browser") printed `HeadlessChrome/159.0.8154.6`.
- Mutation testing under Vitest Browser Mode is ticket 22, "Mutation-testing setup".

**Benchmark finding for the ticket "The cost of bigint".** The `bigint` square root ran at 1.0 million calls a second
on 2^52 + 7, and at 0.55 million on a 31-digit value. `Math.sqrt` on a `number` ran at 311 million. These are
different algorithms, so the comparison is not like for like. That ticket compares the same algorithm on both types.
