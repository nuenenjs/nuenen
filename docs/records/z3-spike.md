# z3 spike: SMT-LIB text in a high-level solver

Run on 2026-11-30 from the repository's own install, on Windows 11 on ARM64.

## Versions

- Node.js 26.13.1 (selected by `.node-version`), npm 12.2.0
- `z3-solver` 5.4.1, exact, in the root devDependencies; `getFullVersion()` reports `5.4.1.0 145c0c51570a357cc558ce898ce77573ba9d4fbf z3-5.4.1`

## Commands

```bash
npm install --save-dev --save-exact z3-solver@5.4.1
node .scratch/spikes/z3-smtlib/probe.ts
```

The probe is a git-ignored TypeScript script run by Node.js type stripping with no flags. It imports `init` and
`killThreads` from the installed package and uses the high-level API only: one `Context`, and per query a new
`Solver`, `set('timeout', 200)`, `fromString(<SMT-LIB text>)`, an awaited `check()`, then `model()` on sat or
`reasonUnknown()` on unknown. Each call is awaited before the next starts. After the three queries it calls
`killThreads(em)` and lets the event loop drain with no `process.exit`.

Queries:

- unsat: an integer above 5 and below 3
- sat: two integers whose sum is 10 and difference is 4
- timeout: positive integers with a cubed plus b cubed equal to c cubed, under a 200 ms z3 timeout

## Outcomes

- unsat: yes
- sat with a model: yes (x = 7, y = 3)
- unknown with reason timeout: yes
- clean exit after killThreads: yes

No outcome read `no`, so no fallback was taken; the smt adapter can load SMT-LIB text into a high-level solver.

## Timings

Three runs, in milliseconds:

| Run | init | unsat check | sat check | timeout check | exit after start | process wall time |
| --- | ---- | ----------- | --------- | ------------- | ---------------- | ----------------- |
| 1   | 181  | 240         | 22        | 240           | 889              | 1726              |
| 2   | 194  | 272         | 29        | 243           | 969              | 1748              |
| 3   | 203  | 268         | 92        | 235           | 996              | 1615              |

The first check of each run includes z3's warm-up. The timeout query returned unknown with reason `timeout` 35 to
43 ms past its 200 ms budget. The process exited with code 0 about 100 ms after `killThreads`.
