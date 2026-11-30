# Evidence — pitfalls

<!-- Written by one researcher role. Consumed by the decider. -->

Dimension: pitfalls
Questions assigned: Whether `z3-solver` runs under Node.js 26 on Windows ARM64, and its start-up cost per check.

Measured 2026-11-23 on this machine (Windows 11 ARM64, `process.arch` = `arm64`, Node.js v26.13.0, V8 14.6) in a scratch
folder outside the repository (`npm init -y`, `npm install z3-solver@latest` -> 5.4.1, the registry's latest, modified
2026-11-11; `Z3.get_full_version()` -> `5.4.1.0 145c0c5 z3-5.4.1`). Nothing was installed into the repository. Probes
are CommonJS files run by plain `node`, with no flags. Source reading used the local clone
`Z3Prover/z3` at `3a7672862` (2026-11-21), `src/api/js/`. The machine is shared with other
sessions, so timings carry noise.

## Finding: z3-solver 5.4.1 runs on Node.js 26 on Windows ARM64 with no flags

- **Claim**: `init()` from `z3-solver` 5.4.1 succeeds under Node.js v26.13.0 on win32/arm64 without any command-line
  flag; over 12 fresh processes every check returned the expected verdict (linear negation `unsat`, `x*x >= 0` negated
  `unsat`, `x*y = 6, x > y > 1` `sat`, a repeated linear check `unsat`), via both `eval_smtlib2_string` and the
  high-level `Solver.check()`. `SharedArrayBuffer` is a global in Node.js 26 (`typeof` -> `function`), which the
  pthread build needs.
- **Source**: measured, `scratchpad\research-pitfalls\probe.cjs` and `bench.cjs` (12 runs, outcomes set
  `unsat/unsat/sat/unsat` only); build flags in `Z3Prover/z3/src/api/js/scripts/build-wasm.ts:78`
  (`-pthread -s USE_PTHREADS=1 -s PTHREAD_POOL_SIZE=0 -s TOTAL_MEMORY=2GB -s WASM_BIGINT`).
- **Confidence**: high
- **Why it matters here**: The charter's fallback ("only 'proved by the solver' waits for z3") is not triggered; the
  step 1 z3 spike can be a confirmation, not a gamble.

## Finding: Start-up costs about 175 ms, the first check about 120 to 230 ms, later checks tens of ms

- **Claim**: Over 12 fresh processes, alternating whether the linear or the nonlinear check ran first: `require`
  median 39.8 ms (33.3-46.6); `init()` median 136.6 ms (120.6-173.1); the first check of a process median 163.6 ms
  (105.9-247.9), 228.9 ms (199.2-247.9) when the linear check went first and 117.9 ms (105.9-127.9) when the nonlinear
  one did; later linear checks median 29.1 ms (11.1-148.7, n=18); a later nonlinear `unsat` median 12.4 ms (5.5-93.8,
  n=6); the nonlinear `sat` median 75.1 ms (57.0-127.9). Whole process wall time (Node.js start, init, four checks,
  exit) median 750 ms (624-840).
- **Source**: measured, `scratchpad\research-pitfalls\bench.cjs` over `probe.cjs`, one fresh context per check,
  10 s solver timeout set.
- **Confidence**: high
  - Confidence note: high for this machine (n=12, alternated order); medium as a general figure (shared machine).
- **Why it matters here**: A `nuenen check` run pays roughly 0.2 s for loading and 0.1-0.25 s for its first query, once
  per process (per Worker if each Worker loads its own instance), then tens of ms per obligation. This agrees with the
  one-off figures of ticket 07 (init 105 ms, first query 109 ms, later 14-62 ms, Node.js 24) and ticket 18.

## Finding: init reserves 2 GB of Wasm memory but resident memory grows by about 48 MB

- **Claim**: The build links with `TOTAL_MEMORY=2GB`; after `init()` the process RSS rose from 51-61 MB to 98-108 MB
  (two runs each mode). The Wasm file is 39.2 MB and the loader 0.4 MB on disk.
- **Source**: measured, `lifecycle.cjs` (`process.memoryUsage()`), `fs.statSync` on the installed `build/` files;
  `build-wasm.ts:78`.
- **Confidence**: medium
  - Confidence note: RSS only; the 2 GB virtual reservation was not measured, and a Worker per instance multiplies it.
- **Why it matters here**: Parallel checking over Workers (user story 59) means one z3 instance per Worker, each
  reserving 2 GB of address space; Worker count should stay small, and a constrained CI runner could refuse it
  (inferred, not measured).

## Finding: One async call at a time per instance; mixing the low-level and high-level APIs crashes the process

- **Claim**: A second low-level async call (`eval_smtlib2_string`) while one is in flight throws synchronously ("you
  can't execute multiple async functions at the same time"). The high-level API queues calls behind an `async-mutex`,
  so two concurrent `Solver.check()` calls both settle. But a high-level check queued behind its mutex while a
  low-level call is still running reaches the same guard and throws an uncaught error that killed the process with
  exit 1 in the first probe run.
- **Source**: measured, `lifecycle.cjs` (first run, exit 1 with that stack trace through `async-mutex` and
  `solver_check_assumptions`; fixed run shows the sync throw and that the first call still settles `sat`);
  `Z3Prover/z3/src/api/js/src/low-level/async-wrapper.js` (`Module.async_call` single
  `capability`); `PUBLISHED_README.md:87-88, 201`.
- **Confidence**: high
- **Why it matters here**: The `smt` adapter must use one API style per instance and serialise its own calls; parallel
  checking needs a separate instance per Worker, not concurrent calls on one.

## Finding: The process exits by itself after a finished check; a hung check keeps it alive until `killThreads`

- **Claim**: In 5.4.1 a process that awaited every check exited on its own with exit 0, with or without `killThreads`
  (only two pipe handles remained, time from last work to exit 0.1 ms). This contradicts the package README, which
  says the workers keep the process alive. A check with no timeout on a hard nonlinear query kept the process alive
  until an outer 20 s kill (exit 124): each async call arms a 600 s `setTimeout` keep-alive that is cleared only when
  the call settles. `killThreads(api.em)` took about 111 ms, rejected the hung call with "Z3 threads were terminated",
  let the process exit, and left the module usable: a following check returned `unsat`.
- **Source**: measured, `lifecycle.cjs` modes `plain`, `kill`, `hang nokill`, `hang kill`, and `reuse.cjs`;
  `Z3Prover/z3/src/api/js/scripts/make-cc-wrapper.ts:98-104` (`threadTimeouts.push(setTimeout(() =>
  {}, 600000))`); `src/kill-threads.ts`; `PUBLISHED_README.md:30-42` (the README's claim).
- **Confidence**: high
  - Confidence note: measured; the README conflict is recorded, not resolved upstream.
- **Why it matters here**: Every solver call needs a timeout (user stories 20-21), and the CLI should call
  `killThreads` on exit or on a budget overrun, since z3's own timeout is the only thing that ends a call otherwise.

## Finding: z3's timeout yields `unknown` with reason `timeout` close to the budget

- **Claim**: `x^3 + y^3 = z^3` over positive integers with a 2 s solver timeout returned `unknown` after 2024 and
  2027 ms, `reasonUnknown()` -> `timeout`.
- **Source**: measured, `lifecycle.cjs` (`plain`, `kill`).
- **Confidence**: high
- **Why it matters here**: User story 20's "unknown, with the budget it ran out of" maps directly onto z3's own answer;
  no outer timer is needed for well-behaved queries.

## Finding: z3 under Vitest 5.1.1 passes and exits in all three pools, adding about 0.5 s per run

- **Claim**: Two test files that each `init()` z3 and run checks passed and exited 0 under `--pool forks`, `threads`
  and `vmThreads`, with and without `killThreads`. Five alternated runs on `forks`: an empty baseline suite wall
  median 685 ms (645-732), Duration 243 ms; the z3 files without `killThreads` 1195 ms (1141-1214), Duration 709 ms;
  with `killThreads` 1232 ms (1176-1561), Duration 771 ms; 0 failures. No "close timed out" or hanging-process message
  appeared.
- **Source**: measured, `scratchpad\research-pitfalls\vt\a.test.ts`, `vt\b.test.ts`, `vt0\empty.test.ts`,
  `vbench.cjs`; Vitest 5.1.1 (`latest` dist-tag, `npm view vitest dist-tags`).
- **Confidence**: high
  - Confidence note: high for Node.js projects; Browser Mode was not tested here (ticket 23's spike covers z3 on a
    cross-origin-isolated page).
- **Why it matters here**: The `smt` package can be tested in Vitest's Node.js project with no special pool; each test
  file pays its own init because each file runs isolated, so solver tests are best grouped in few files (inferred).

## Finding: None of the spec's "Further Notes" risks exists in the codebase yet, because no package code exists

- **Claim**: The repository has no `packages/` folder and no `z3`, `vitest`, `rollup`, `esbuild`, `vite`, `bigint` or
  `Worker` mention in `package.json`, `project.json`, `nx.json`, the tsconfigs or `eslint.config.ts` (positive control:
  `"nx"` matched twice in `package.json`). So the unverified lowering, the three-bundler removal measurement and the
  `bigint` cost are risks of code still to be written, not present traps. The measurements behind them live only in
  git-ignored spikes (`.scratch/spikes/16-bundler/`, `08-source-lowering/`, `18-arrays/`, `23-24-browser/`).
- **Source**: Grep over those config files; `ls packages` -> absent; `evidence-codebase.md` ("The repository holds no
  product code yet").
- **Confidence**: high
- **Why it matters here**: The planner should place the guards (the agreement test, a bundler removal test, a `bigint`
  benchmark) with the code that creates each risk, since nothing exists to retrofit.

## Assigned questions — answers

- Whether `z3-solver` runs under Node.js 26 on Windows ARM64, and its start-up cost per check. → Yes, measured: `z3-solver` 5.4.1 runs on Node.js v26.13.0, win32/arm64, with no flags (`SharedArrayBuffer` is available; the build needs pthreads and reserves 2 GB). Over 12 alternated fresh processes: `require` 40 ms and `init()` 137 ms median (121-173), first check 164 ms median (106-248), later linear checks 29 ms median, later nonlinear `unsat` 12 ms, nonlinear `sat` 75 ms; a whole one-shot process about 750 ms. It exits cleanly once every call has settled; a call without a timeout keeps the process alive (600 s keep-alive) until `killThreads`, which also leaves the module reusable. Under Vitest 5.1.1 it passes in the forks, threads and vmThreads pools and adds about 0.5 s per run. Pitfalls: one async call per instance, and mixing low-level with high-level calls can crash the process.

## Dead ends

- Reading the installed package's files with `cat` or the Read tool — blocked by the `node_modules` deny rule even in
  the scratch folder; used the local z3 clone's `src/api/js/` and `node -p require(...)` instead. The clone is at a
  later commit than the 5.4.1 release, so source line numbers may differ slightly from the published build.
- `npx vitest` for timing — its wall time (3.3-5.2 s) was dominated by `npx` resolution; switched to
  `node node_modules/vitest/vitest.mjs` for the benchmark.
- Vitest console output of the z3 test files did not show in the default reporter; per-file init times inside Vitest
  were therefore not captured, only run totals.
- Browser Mode with z3 — not run; out of the assigned question and covered by ticket 23's spike.
