---
id: T013
title: Add the residue and the tagged simplifier to calculus
wave: 5
deps: [T010]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - packages/calculus/src
  - packages/calculus/src/residue.test.ts
  - packages/calculus/src/simplify.test.ts
---

# T013 — Add the residue and the tagged simplifier to calculus

## Context

Two derivation aids complete the calculus: the residue of a candidate step's precondition that the invariant does not already give, so that a guard can be derived instead of guessed, and a simplifier whose laws are published, tagged and tested per statement kind, so that simplification never changes the meaning of a nondeterministic statement (`tracker/first-slice/spec.md`, Programs as values). Each law's tag names the statement kind it applies to. Simplifying an already simplified predicate must return it unchanged.

## Approach

- The residue is a predicate R such that the invariant conjoined with R implies the step's weakest precondition for the invariant; test it on a step whose residue is a guard.
- Publish the laws as an exported, read-only list, each with its tag and its own test; a law that would merge or drop a guarded command of a nondeterministic statement is not published.
- Build it test-first through the lz-tdd skills (`lz-tdd:lz-red`, `lz-tdd:lz-tpp`, `lz-tdd:lz-refactor`), one test per cycle, and append a cycle log (the test, the transformation, the refactoring) to this file's Log.
- Tests drive the package through its public entry point and assert what a user of it observes, never an internal structure or a private function (`tracker/first-slice/spec.md`, Testing Decisions).
- Erasable-syntax TypeScript under the workspace's strict tsconfig and ESLint rules: no `as` casts, no `any`, no non-null `!`, lowerCamelCase constants; browser-capable sources use no Node.js globals, and `check` reads and writes no files.
- Run Nx as `npm exec -- nx`; never pass `--skip-nx-cache` or set `NX_DAEMON=false`. Red-green cycles and the Verify run the package's `test`, `typecheck` and `lint` locally; `test-browser` and `mutate` are heavy runs that go to CI (AGENTS.md, Nx workspace), so never run them locally. The check run pushed after this task lands runs `test-browser`, and a red run comes back as a fix task (PLAN.md, CI evidence).
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses in files or commit messages. Oracle firewall: never read, list, glob or search the git-ignored store; scope every search to the folder you mean.

## Interface contract

- None

## Intent coverage

- SC5

## Acceptance criteria

1. `packages/calculus/src/residue.test.ts` shows the residue of a candidate step against an invariant as the part the invariant does not give, and an empty residue (`true`) when the invariant already gives the step's precondition.
2. (SC5) `packages/calculus/src/simplify.test.ts` holds one test per published law, each law carries its statement-kind tag, and simplifying an already simplified predicate returns it unchanged (E8).
3. No published law changes the `wlp` or `wp` of a statement with two true guards.

## Verify

```bash
ls packages/calculus/src/residue.test.ts packages/calculus/src/simplify.test.ts && npm ci && npm exec -- nx run-many -t typecheck lint test -p calculus
```

Heavy: no

## Log

- 2026-11-30 — created by planner
