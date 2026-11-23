# Spike: one contract, three surfaces

Type: prototype
Status: resolved
Blocked by:

## Question

Can one contract written as ordinary TypeScript (no annotation comments) serve production code, an ESLint rule and a
test API at once? Build the smallest working version: a function with `requires` and `ensures` and a loop with an
invariant and a bound; the contract checked at run time; an ESLint rule that reads the contract values and reports a
loop with an invariant but no bound; and a test API that turns the contract into property tests over `bigint`. Report
what worked, what TypeScript could not see, and the size of each part.

## Answer

Spike of 2026-11-22, measured. Files: `.claude/worktrees/afk-main/.scratch/spikes/06-three-surfaces/` (git-ignored;
copied to the main checkout's `.scratch/spikes/` at the end of the run). Node.js 24.22.0, ESLint 10.13.0,
typescript-eslint 8.72.1, TypeScript 6.0.3. `node --test spike.test.ts`: 3 pass, 0 fail.

- **Yes, one contract value serves all three surfaces.** A contract is a plain object (`name`, `requires`, `ensures`)
  and a loop spec is another (`invariant`, `bound` as a `bigint`). Production code wraps an implementation with
  `implement(contract, f)`, and a violation throws an error naming the clause and the values. The test surface
  samples the precondition's domain and returns the first counterexample: it found `n = 0` for a deliberately wrong
  integer square root, and none for the right one in 500 samples. An ESLint rule of 29 lines reads the loop spec's
  object literal and reports an invariant without a bound. The runtime and test parts are 100 lines.
- **What it cannot do: prove.** Predicates written as TypeScript functions are opaque. A lint rule sees only their
  syntax and a test only their values, so nothing can compute a weakest precondition from them. The proof surface
  needs predicates and statements as data, as in ticket 07, "Spike: a weakest-precondition calculator and a solver", where one
  data representation served the solver and a run-time evaluator alike. So the choice for ticket 08, "How programs and predicates
  are written" is not functions versus data but which surface owns the meaning. Claude's inference: data is the
  meaning, and functions are a convenience compiled from it or checked against it.
- **What TypeScript cannot see: a tagged template's text.** A probe (`template-types.ts`) shows that a tag function
  receives `TemplateStringsArray`, not the literal strings, so ``tag`r * r <= n` `` cannot be parsed in the type
  system (tsc: TS2741). A plain call with a string literal does keep the literal type, and a type-level parser ran on
  it. So a template-literal notation, Lars's Zod-style idea included, is checked at run time, with schemas validating
  the parsed result; static checking of the text needs a lint rule or a build plugin, or the call form instead of the
  tag form.
- **Cost of the lint surface.** The rule matched on the callee's name `loop`. A real rule must resolve the import with
  type information so a local function of the same name is not mistaken for it.
