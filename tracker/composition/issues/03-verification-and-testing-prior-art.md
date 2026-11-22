# Verification and testing prior art

Type: research
Status: resolved
Blocked by:

## Question

What do these do, how mature are they, and what can this repository take from each? Bombadil and Antithesis's
property-based testing; Crockford's JSCheck, JSLint and the subset of _JavaScript: The Good Parts_; LemmaScript and
other annotation-comment verifiers; TLA+ and how pstack's `create-formal-verification-skill`,
`maintain-formal-verification-skill` and `statechart` skills use it; Babel and Vite plugins that check or erase
contracts; computation in TypeScript's type system (Turing-completeness, its limits for proofs); and how existing
libraries treat `number` versus `BigInt`. Extends `.scratch/research/prior-art.md` of 2026-11-21.

## Answer

Researched 2026-11-22 by a researcher agent; the report, with sources and its measured-versus-inferred marks, is
`.scratch/research/verification-and-testing-prior-art.md` (git-ignored). Measured findings that later tickets use:

- **fast-check** 4.11.0 is the mature generator and shrinker; its model-based commands have a `check` (a guard) and a
  `run` (a command), so a guarded-command program maps onto `fc.commands`. Its default 100 runs of
  `fc.maxSafeInteger()` missed the 2^53 edge; 1,000 runs found it at run 109.
- **Bombadil** ships specifications as plain exported values with three-valued results; **TLC** reports results within
  a stated bound; pstack's `statechart` and formal-verification skills show an upkeep discipline (coverage record, show
  each check failing on a broken variant, replay counterexamples against the code).
- **LemmaScript** 0.6.11 keeps specs in `//@` comments, which its own docs say are strings the TypeScript checker never
  sees; it models `number` as an ideal integer by default and plans a safe-integer mode.
- **JSLint** (v2026.10.30) enforces a strict subset by default with named opt-ins; JSCheck is dormant and has no
  shrinking.
- **Bundlers erase plain contract calls** without compiler plugins: a `define`d flag around checks, or predicates passed
  as thunks with Rolldown's pure-function list, removed the checks and their cost. Babel 8, Vite 8 on Rolldown and
  TypeScript 7.0.2's `unstable/*` compiler API make compiler-plugin designs fragile.
- **Type-level computation** stops at about 1,000 tail-recursive steps (TS2589), and on a non-literal `number` it
  silently returns a wrong literal; it checks instances, not laws. A tag never sees its text as literal types, but its
  holes keep theirs; a string-literal argument can be parsed at the type level.
- **Tagged templates** are parsed once per call site (the strings array is the same frozen object), and holes can be
  validated with any Standard Schema validator (Zod 4.6.7 measured).

Its five ideas most worth taking: programs and specifications as values, never comments; fast-check as the solver-free
checker; a named number model; three-valued, bounded results; erasure by stable bundler features.
