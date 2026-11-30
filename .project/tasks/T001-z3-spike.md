---
id: T001
title: Run the z3 spike from the repository's own install
wave: 1
deps: []
status: done
agent: build_T001
base: 241751bdf9d5f8da14325e7d088c38f61233627f
worktree: null
task_branch: null
files:
  - package.json
  - package-lock.json
  - docs/records/z3-spike.md
  - .scratch/spikes/z3-smtlib
---

# T001 — Run the z3 spike from the repository's own install

## Context

The charter puts the z3 spike first: the `smt` adapter rests on z3-solver 5.4.1 accepting SMT-LIB text in a high-level solver, which the earlier probes never measured (`.project/SYNTHESIS.md`, The z3 lifecycle in the smt package). Those probes did measure that z3-solver 5.4.1 runs on Node.js 26 on Windows on ARM64 with no flags, that one async call at a time per instance is safe, that mixing the low-level and high-level APIs crashes the process, that z3's timeout yields unknown with reason timeout close to the budget, and that a hung check keeps the process alive until `killThreads`. This task installs z3-solver into the workspace at the pinned version and records the spike's four outcomes from that install. If the high-level text route fails, the decided fallback is the low-level `eval_smtlib2_string` call alone, and only the result "proved by the solver" waits.

## Approach

- Add `z3-solver` to the root devDependencies at exactly 5.4.1 (`npm install --save-dev --save-exact z3-solver@5.4.1`); name no other package in the install, and never install TypeScript without a version (an unversioned install fetches TypeScript 7).
- Write the probe as a git-ignored TypeScript script under `.scratch/spikes/z3-smtlib/` that imports the installed package: one high-level solver object per query with the SMT-LIB text loaded into it, then its check, model and reason-unknown calls. Run one unsat query, one sat query whose model is read back, and one query that hits a small timeout set through z3's own timeout parameter; then call `killThreads` and confirm the process exits by itself.
- Await each call before starting the next, and never use both API styles in one process. If the high-level text route fails, run a second probe with the low-level call alone and record both outcomes.
- Record versions, commands, outcomes and timings in the record; keep local user paths and machine names out of it.
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses in files or commit messages. Oracle firewall: never read, list, glob or search the git-ignored store; scope every search to the folder you mean.

## Interface contract

- z3 spike record: `docs/records/z3-spike.md` states, one line each, whether SMT-LIB text loaded into a high-level z3 solver gave unsat (`- unsat: yes|no`), sat with a model (`- sat with a model: yes|no`), unknown with reason timeout (`- unknown with reason timeout: yes|no`), and whether the process exited cleanly after `killThreads` (`- clean exit after killThreads: yes|no`); when any of them reads `no`, a `- fallback: ` line names the fallback taken, and when it records that the high-level text route failed, the smt adapter uses the low-level `eval_smtlib2_string` call alone.

## Intent coverage

- SC1

## Acceptance criteria

1. Root package.json lists `z3-solver` at exactly 5.4.1 in devDependencies, and package-lock.json records it with a sha512 integrity hash.
2. `docs/records/z3-spike.md` holds the four lines `- unsat: yes` or `no`, `- sat with a model: yes` or `no` (followed by the model's values), `- unknown with reason timeout: yes` or `no`, and `- clean exit after killThreads: yes` or `no`, with the Node.js and z3-solver versions and the probe's commands; when any line reads `no`, a `- fallback: ` line names the fallback taken (the low-level call alone) and says that only "proved by the solver" waits.
3. No file from the git-ignored scratch folder is committed.

## Verify

```bash
npm ci && npm ls z3-solver@5.4.1 && rg -n '^- unsat: (yes|no)$' docs/records/z3-spike.md && rg -n '^- sat with a model: (yes|no)' docs/records/z3-spike.md && rg -n '^- unknown with reason timeout: (yes|no)$' docs/records/z3-spike.md && rg -n '^- clean exit after killThreads: (yes|no)$' docs/records/z3-spike.md && { ! rg -q '^- (unsat|sat with a model|unknown with reason timeout|clean exit after killThreads): no' docs/records/z3-spike.md || rg -q '^- fallback: .+' docs/records/z3-spike.md; }
```

Heavy: no

## Log

- 2026-11-30 — created by planner
- 2026-11-30 — revised by planner: Verify checks the sat line and the fallback line (plan panel F4)
- 2026-11-30 — coder: added `z3-solver` 5.4.1 exact to root devDependencies (lockfile adds it and `async-mutex` 0.3.2, both with sha512 integrity); ran the git-ignored high-level probe `.scratch/spikes/z3-smtlib/probe.ts` three times on Node.js 26.13.1: unsat yes, sat with a model yes (x = 7, y = 3), unknown with reason timeout yes (about 240 ms on a 200 ms budget), clean exit after killThreads yes (exit code 0, about 100 ms later); no fallback needed. Wrote `docs/records/z3-spike.md`. Verify: exit 0.
- 2026-11-30 — orchestrator Verify (sidecar gsd-path-verify/task-t001-verify): pass, exit 0; output tail:
  ```
  
  12 moderate severity vulnerabilities
  
  To address issues that do not require attention, run:
    npm audit fix
  
  To address all issues possible, run:
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  @nuenen/source@ <gsd-worktree-root>/verify/task-t001-verify
  `-- z3-solver@5.4.1
  
  31:- unsat: yes
  32:- sat with a model: yes (x = 7, y = 3)
  33:- unknown with reason timeout: yes
  34:- clean exit after killThreads: yes
  ```
