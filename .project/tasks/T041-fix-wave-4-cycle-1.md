---
id: T041
title: Fix wave 4 cycle 1 review findings in T011
wave: 12
deps: [T011, T040]
status: done
agent: build_T041
base: 02be95b937fa2d0ae4ecfeea52300609568f8476
worktree: null
task_branch: null
files:
  - packages/smt/src
  - packages/smt/src/definedness.test.ts
  - packages/smt/src/z3-adapter.test.ts
---

# T041 — Fix wave 4 cycle 1 review findings in T011

## Context

Repair task created from the wave 4 cycle 1 review of T011, revised in build repair at recovery base 8b2e8e8. The failed
criteria and every reviewer observation are recorded verbatim under Review findings; the source task contracts are
unchanged, so read them and `.project/intent/INTENT.md` before editing. Once T040 has made `calculus` `wp` join
definedness with `cand`, `smt` emits an implication's definedness as strictly as `calculus` `definedness` does, so the
emitter's special implication rule goes (Lars, 2026-12-05: "2: OK" on "Align `calculus` `wp` with Gries §9.1 (`cand`),
and drop T011's special implication rule after that."; SYNTHESIS Settled, "Definedness in `wp`"). The wave's panel
corrected two points of the review, and both are carried here.

## Approach

- In `wellDefined` (`packages/smt/src/index.ts`), an implication's definedness is both operands' definedness, as in
  `calculus` `definedness`; `cand` and `cor` keep their present rules. Emitting `definedness` from `@nuenen/calculus`
  directly is an equal choice, as the review's fix says.
- Panel finding F2: the review's example for this finding is wrong, since `y != 0 => (y != 0 and (x div y) = 1)` is
  satisfiable at `y = 1, x = 0`, and no z3 run stood behind it. The departure is that the emitter guards the consequent's
  definedness with the antecedent, while `calculus` `definedness` conjoins both operands' definedness. For the new
  solver test, use a postcondition that holds wherever it is defined,
  such as `x = x`, which the assignment `x := x div y` turns into `(x div y) = (x div y)`, so "comes back unsat" is what
  the run can show.
- Panel finding F3: T011 acceptance 1 fails together with the interface contract, because the implication test pins the
  consequent's definedness only under the antecedent; acceptance 2 below restates it.
- T040 changed the implication test's expected text to the `cand`-joined `wp` under the old rule; rewrite that test to
  pin the strict reading, with a title that says so.
- Keep `definedness.test.ts` to emitted text, so it runs in both Vitest projects; solver-backed tests go in
  `z3-adapter.test.ts`, the one Node.js-only solver file.
- Build it test-first through the lz-tdd skills (`lz-tdd:lz-red`, `lz-tdd:lz-tpp`, `lz-tdd:lz-refactor`), one test per
  cycle, and append a cycle log (the test, the transformation, the refactoring) to this file's Log.
- Run Nx as `npm exec -- nx`; never pass `--skip-nx-cache` or set `NX_DAEMON=false`. Run `test`, `typecheck` and `lint`
  locally; `test-browser` and `mutate` are heavy runs that go to CI (AGENTS.md, Nx workspace). The landing reruns the
  Verify of T009 and T011; record their results in the Log.
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses. Oracle firewall:
  never read, list, glob or search the git-ignored store; scope every search to the folder you mean.

## Interface contract

- Definedness join (T040 sets it, T041 consumes it): `wp(S, Q)` joins the definedness of an assignment's values, of a
  local block's declared values and of an alternative's guards to the rest of the weakest precondition with `cand`, the
  definedness first, and gives the rest unchanged where that definedness is `true`; `wlp` keeps its present join.
  `definedness(implies(a, b))` in `@nuenen/calculus` is `definedness(a)` conjoined with `definedness(b)`, and once
  T041 lands, `toSmtLib(obligation)` asserts beside the negated predicate a condition equivalent to
  `definedness(obligation.predicate)`, with no rule of its own for an implication.

## Intent coverage

- None

## Acceptance criteria

1. `@nuenen/smt` solver seam: `toSmtLib(obligation: Obligation): string` emits the negation of the obligation's predicate with every definedness condition, declaring each program variable and logical constant as an `Int` or `Bool` symbol, constants unconstrained (T009 for the core forms, T011 for every form); `createZ3Adapter(): Z3Adapter` (T009) loads `z3-solver` on its first decision, where `Z3Adapter` is `{ decide(smtLib: string, budgetMs: number): Promise<SolverAnswer>; dispose(): Promise<void> }` and `SolverAnswer` is `{ status: 'unsat' } | { status: 'sat'; model: State } | { status: 'unknown'; reason: string }`; `SolverSeam` is `{ toSmtLib: typeof toSmtLib; createZ3Adapter: typeof createZ3Adapter }`, the shape of the module.
2. T011 acceptance 1, restated (panel F3): `packages/smt/src/definedness.test.ts` asserts the definedness condition of every partial term alongside the negated obligation in every state, an implication's included: the test titled "asks for the consequent of an implication to be defined only where its antecedent holds" is gone, and a test whose title contains "both operands of an implication" pins the strict reading.
3. `packages/smt/src/z3-adapter.test.ts` holds a test whose title contains "precondition that rules out a zero divisor": the postcondition obligation of `x := x div y` under precondition `y != 0`, with a postcondition that holds wherever it is defined, comes back unsat, so the precondition still guards the division through the `cand` in `wp`.
4. `typecheck`, `lint` and `test` pass for `smt`, with T011's other acceptance criteria still met.

## Verify

```bash
set -e
(
ls packages/smt/src/definedness.test.ts packages/smt/src/z3-adapter.test.ts && ! rg -q -F 'defined only where its antecedent holds' packages/smt/src/definedness.test.ts && rg -q -F 'both operands of an implication' packages/smt/src/definedness.test.ts && rg -q -F 'precondition that rules out a zero divisor' packages/smt/src/z3-adapter.test.ts && npm ci && npm exec -- nx run-many -t typecheck lint test -p smt
)
```

Heavy: no

## Review findings

### t011_interface_contract
Criterion: `@nuenen/smt` solver seam: `toSmtLib(obligation: Obligation): string` emits the negation of the obligation's predicate with every definedness condition, declaring each program variable and logical constant as an `Int` or `Bool` symbol, constants unconstrained (T009 for the core forms, T011 for every form); `createZ3Adapter(): Z3Adapter` (T009) loads `z3-solver` on its first decision, where `Z3Adapter` is `{ decide(smtLib: string, budgetMs: number): Promise<SolverAnswer>; dispose(): Promise<void> }` and `SolverAnswer` is `{ status: 'unsat' } | { status: 'sat'; model: State } | { status: 'unknown'; reason: string }`; `SolverSeam` is `{ toSmtLib: typeof toSmtLib; createZ3Adapter: typeof createZ3Adapter }`, the shape of the module.
- `@nuenen/smt` solver seam: `toSmtLib(obligation: Obligation): string` emits the negation of the obligation's predicate with every definedness condition, declaring each program variable and logical constant as an `Int` or `Bool` symbol, constants unconstrained (T009 for the core forms, T011 for every form); `createZ3Adapter(): Z3Adapter` (T009) loads `z3-solver` on its first decision, where `Z3Adapter` is `{ decide(smtLib: string, budgetMs: number): Promise<SolverAnswer>; dispose(): Promise<void> }` and `SolverAnswer` is `{ status: 'unsat' } | { status: 'sat'; model: State } | { status: 'unknown'; reason: string }`; `SolverSeam` is `{ toSmtLib: typeof toSmtLib; createZ3Adapter: typeof createZ3Adapter }`, the shape of the module. — found: `wellDefined` gives `implies` the same reading as `cand` (`packages/smt/src/index.ts:104-111`, pinned by `definedness.test.ts:262`), so the consequent's definedness is asserted only where the antecedent holds. The interface's one definition of definedness is `calculus` `definedness` (T010/IF2, T011/IF2), which for `implies` is strict (`packages/calculus/src/index.ts:477-482`): measured, `definedness(implies(y != 0, wp(x := x div y, x = 1)))` is `y != 0`. So the emitted condition is not the obligation's definedness condition: z3 answers unsat for `y != 0 => (y != 0 and (x div y) = 1)` while `evaluate` of the predicate at y = 0 is `undefined`, the disagreement T011's Log records. The Approach line "so the emitter and the evaluator agree" therefore no longer holds for implications. Lars's ruling of 2026-12-05 ("2: OK" on "Align `calculus` `wp` with Gries §9.1 (`cand`), and drop T011's special implication rule after that.") requires the rule removed once `wp` joins with `cand`. The rest of the bullet holds: every program variable and constant is declared as an `Int` or `Bool` symbol (`index.ts:64-68`), constants unconstrained (`definedness.test.ts:279`; z3 model holds `X`, `z3-adapter.test.ts:246-264`). fix: after the `calculus` `cand` fix for `wp` (T010's IF3 finding) lands, delete the `implies` arm from `wellDefined` in `packages/smt/src/index.ts:104-111` so an implication's definedness is both operands' definedness, as in `calculus` `definedness` (or emit `definedness` from `@nuenen/calculus` directly), rewrite `definedness.test.ts:262` to pin the strict reading, and add a solver test in `z3-adapter.test.ts` that the postcondition obligation of `x := x div y` under precondition `y != 0` comes back unsat, so the precondition still guards the division through the `cand` in `wp`.

## Log

- 2026-12-05 — created by dispatch_driver.py fix-tasks from wave 4 cycle 1
- 2026-12-05 — revised by planner (build repair at recovery base 8b2e8e8): depends on T040, whose `cand` join this needs and whose `definedness.test.ts` change it builds on; carries the panel's F2 (corrected witness) and F3 (T011 acceptance 1 restated), the definedness-join interface shared with T040, and a Verify that fails while the old implication rule stands
- 2026-12-05 — build_T041: removed the `implies` arm from `wellDefined` in `packages/smt/src/index.ts`, so an
  implication's definedness is both operands' definedness (the default arm), as in `calculus` `definedness`; `cand`
  and `cor` keep their rules. Consequences carried in the tests: ten expected texts in `definedness.test.ts` lose the
  `(=> true ...)` guard on their definedness conjunct (the precondition no longer guards it); the z3 table test
  "agrees with evaluate on div, mod, quot, rem and exact division ..." pinned `a` and `b` in a precondition, which no
  longer guards the quotient's definedness, so its obligation is now built directly as `not(pinned) cor (quotient =
  value)`, keeping unsat for defined rows and sat with the pinned model for divisor 0.
- 2026-12-05 — build_T041 lz-tdd cycle log:
  - 1 | definedness.test.ts "asks for both operands of an implication to be defined, whatever its antecedent" (replaces
    the antecedent-guarded test) | red: `Tests  1 failed | 14 passed (15)` / `AssertionError: expected
    '(declare-const |y| Int)\n(declare-con…' to be '(declare-const |y| Int)\n(declare-con…' // Object.is equality` |
    green: delete the `implies` case so it falls to the default arm (conjoin both operands), with the ten pinned texts
    and the z3 table obligation above updated to the new emission | refactor: none (arm already minimal; comment
    rewritten to drop the implication rule)
  - test-after | z3-adapter.test.ts "answers unsat for a division under a precondition that rules out a zero divisor"
    (`x := x div y` under `y != 0`, postcondition `x = x`) | pins that the `cand` in `wp` still guards the division
    once the emitter reads implication strictly; passed on its first run
- 2026-12-05 — build_T041 Verify: exit 0 (`npm ci`, then `nx run-many -t typecheck lint test -p smt`: 3 tasks
  succeeded); `node tools/public-paths.ts` exit 0. T009 and T011 Verify reruns are left to the landing.
- 2026-12-05 — orchestrator Verify (sidecar gsd-path-verify/task-t041-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      34ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p smt
  ```
- 2026-12-05 — orchestrator regression Verify of T009 (sidecar gsd-path-verify/task-t041-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      31ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p smt
  npm notice run npx
  npm notice run nx show project smt --json
  ```
- 2026-12-05 — orchestrator regression Verify of T011 (sidecar gsd-path-verify/task-t041-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      36ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p smt
  ```
