# Evidence — domain

<!-- Written by one researcher role. Consumed by the decider. -->

Dimension: domain
Questions assigned: Which upstream rule names still exist at the versions installed when the lint package is built.

Method (2026-11-23): versions read from `package-lock.json`; `latest` dist-tags from `npm view`. All rule facts below
were measured by loading the packages from a scratch install (outside the repository), not read from docs:
`builtinRules` from `eslint/use-at-your-own-risk`, `plugin.rules` from `typescript-eslint`, each rule's `meta`
(`deprecated`, `docs.requiresTypeChecking`, `schema`, `defaultOptions`), and behaviour probes through ESLint's
`Linter` on small code samples. Probe scripts: `probe.cjs`, `probe2.cjs`, `probe3.cjs`, `behave.mjs`, `behave2.mjs` in
the session scratchpad `research-domain` folder (temporary).

## Finding: installed and latest versions

- **Claim**: The repository installs `eslint` 10.13.0, `typescript-eslint` 8.73.0 (and every `@typescript-eslint/*`
  package at 8.73.0), `typescript` 6.0.3. The `latest` dist-tags on 2026-11-23 are `eslint` 10.15.0 and
  `typescript-eslint` 8.74.0. The lint spec names typescript-eslint 8.72.1, one minor behind what is installed.
- **Source**: `package-lock.json` `packages["node_modules/…"].version`; `npm view eslint dist-tags --json`,
  `npm view typescript-eslint dist-tags --json`.
- **Confidence**: high
  - Confidence note: measured
- **Why it matters here**: the spec's "versions are re-checked when the package is built" applies to 10.13.0/8.73.0
  now and 10.15.0/8.74.0 if the package is built after an upgrade; both pairs were checked.

## Finding: every reused rule exists, none is deprecated, at both version pairs

- **Claim**: `no-labels`, `no-continue`, `no-fallthrough`, `eqeqeq`, `no-implicit-coercion`, `no-cond-assign`,
  `no-sequences`, `no-var`, `guard-for-in` and `no-restricted-syntax` exist in ESLint 10.13.0 and 10.15.0 with
  `deprecated: false` and no type information; `switch-exhaustiveness-check` and `strict-boolean-expressions` exist in
  typescript-eslint 8.73.0 and 8.74.0 with `deprecated: false` and `requiresTypeChecking: true`. Between 10.13.0 and
  10.15.0 the core rule set is unchanged (292 rules, none added or removed); between 8.73.0 and 8.74.0 the
  typescript-eslint rule set is unchanged (137 rules). None of ESLint's 93 deprecated core rules is one the spec reuses.
- **Source**: `probe.cjs`, `behave2.mjs` against scratch installs of eslint 10.13.0 and 10.15.0, typescript-eslint
  8.73.0 and 8.74.0.
- **Confidence**: high
  - Confidence note: measured
- **Why it matters here**: the spec's reuse list stands as written; no rename or replacement is needed.

## Finding: options the spec's behaviour needs, per reused rule

- **Claim**: the reused rules need these options (each option name and default measured from `meta.schema` /
  `defaultOptions`; behaviour measured where marked):
  - `no-labels`: defaults `allowLoop: false, allowSwitch: false` already ban every label. Measured: reports the label
    and `continue outer`.
  - `no-continue`: no options.
  - `no-fallthrough`: default `allowEmptyCase: false`; also has `commentPattern` and `reportUnusedFallthroughComment`.
    By default a `// falls through` comment still suppresses the report (inferred from the option's existence, not
    probed); a strict config would need a `commentPattern` that never matches. Measured: reports a non-empty case that
    falls through.
  - `eqeqeq`: default `["always"]`; the schema offers `{ null: "always" | "never" | "ignore" }` and the `"smart"` /
    `"allow-null"` forms. Setting `{ null: "always" }` explicitly pins `== null` as banned (the default `null` mode was
    not probed). Measured: `"always"` reports `v == '1'`.
  - `no-implicit-coercion`: defaults `boolean, number, string: true`, `allow: []`; `disallowTemplateShorthand: false`
    by default, so `` `${x}` `` passes unless set true. Measured: reports `!!v`.
  - `no-cond-assign`: default `"except-parens"` allows `if ((x = 1))`; `"always"` is needed. Measured: `"always"`
    reports `if ((x = 1))`.
  - `no-sequences`: default `allowInParentheses: true` allows `if ((f(), x))`; `false` is needed. Measured: reports
    `if (f(), x)`.
  - `no-var`: no options.
  - `guard-for-in`: no options; it only requires an `if` wrapping the body, so it does not ban `for...in`. Measured:
    passes `for (k in o) { if (Object.hasOwn(o, k)) … }`.
  - `no-restricted-syntax` with selector `ForInStatement` bans every `for...in`. Measured.
  - `switch-exhaustiveness-check`: options `allowDefaultCaseForExhaustiveSwitch` (default true),
    `considerDefaultExhaustiveForUnions` (default false), `requireDefaultForNonUnion` (default false),
    `defaultCaseCommentPattern`.
  - `strict-boolean-expressions`: defaults `allowString: true`, `allowNumber: true`, `allowNullableObject: true`, all
    other `allow*` false. "Conditions are booleans, no truthiness" needs `allowString`, `allowNumber` and
    `allowNullableObject` set to false.
- **Source**: `probe.cjs`, `probe2.cjs`, `behave.mjs`.
- **Confidence**: high
  - Confidence note: high for option names and defaults; medium for the `no-fallthrough` comment behaviour (not probed).
- **Why it matters here**: four reused rules (`no-cond-assign`, `no-sequences`, `strict-boolean-expressions`,
  `guard-for-in`) do not give the spec's behaviour at their defaults.

## Finding: the two type-aware rules are not in typescript-eslint's presets

- **Claim**: neither `@typescript-eslint/strict-boolean-expressions` nor `@typescript-eslint/switch-exhaustiveness-check`
  is set in `strictTypeChecked`, `recommendedTypeChecked` or `stylisticTypeChecked` at 8.74.0; `no-var` is set to
  `error` in all three. Both type-aware rules need `parserOptions.projectService` (or `project`) in the user's config.
- **Source**: `probe2.cjs` (merged `rules` of each `tseslint.configs.*` array).
- **Confidence**: high
  - Confidence note: measured
- **Why it matters here**: the package must turn both on itself, and its config needs type information to run them,
  which also fixes the RuleTester seam's need for `projectService`.

## Finding: `no-restricted-syntax` holds one option list, and a later config replaces it

- **Claim**: when two flat-config objects both set `no-restricted-syntax`, only the later object's selectors apply;
  the lists are not merged. Measured: a package entry banning `ForInStatement` followed by a user entry banning
  `LabeledStatement` reports only the label.
- **Source**: `behave2.mjs`.
- **Confidence**: high
  - Confidence note: measured
- **Why it matters here**: every ban the package routes through `no-restricted-syntax` (`for...in`, and any of the
  selector routes below) is silently dropped when a user sets `no-restricted-syntax` for their own reasons, and none of
  them can be a separately named opt-out. A rule the package writes has its own name.

## Finding: no `break` out of a loop — no upstream rule covers it

- **Claim**: no rule in ESLint core, typescript-eslint 8.74.0, eslint-plugin-unicorn 80.0.0, eslint-plugin-functional
  10.0.1 or eslint-plugin-sonarjs 4.2.2 bans a plain `break` out of a loop while allowing `break` in a `switch` case.
  Measured: `unicorn/no-break-in-nested-loop` reports only a `break` in a loop nested in a switch (or loop), not a
  loop's own `break`; `sonarjs/too-many-break-or-continue-in-loop` allows one `break`. A `no-restricted-syntax`
  selector `:matches(<loops>) BreakStatement:not(SwitchCase BreakStatement)` catches the plain case and leaves a switch
  `break` alone, but misses a loop `break` whose loop sits inside a `switch` case (false negative, measured).
- **Source**: `probe2.cjs` (rule-name scan), `probe3.cjs` (descriptions), `behave.mjs`.
- **Confidence**: medium
  - Confidence note: high for the three probed rules; medium for "no rule" (name and description scan of four rule
    sets, not every rule run).
- **Why it matters here**: confirms the spec's decision to write this rule.

## Finding: no `return` inside a loop — no upstream rule; a selector is a partial cover

- **Claim**: no upstream rule found; `no-unreachable-loop` does not report a conditional `return` in a loop (measured).
  The selector `:matches(<loops>) ReturnStatement:not(:matches(<loops>) :function ReturnStatement)` reports a `return`
  in a loop body and skips returns in callbacks and top-of-function guard clauses (measured). By construction it would
  also skip a `return` in a loop that is itself inside a callback inside an outer loop (inferred, not probed).
- **Source**: `behave.mjs`.
- **Confidence**: medium
- **Why it matters here**: confirms the spec's decision to write this rule.

## Finding: one `return` at the end — no upstream rule found

- **Claim**: no single-exit rule appears among the names and descriptions scanned. The nearest rules are about other
  properties: `consistent-return` (core), `sonarjs/no-inconsistent-returns` (needs types), `sonarjs/no-invariant-returns`,
  and `unicorn/prefer-early-return`, which pushes the opposite way (early returns).
- **Source**: `probe.cjs`, `probe2.cjs`, `probe3.cjs`.
- **Confidence**: medium
  - Confidence note: name and description scan, no behaviour probe
- **Why it matters here**: confirms the spec's decision to write the opt-in rule; `unicorn/prefer-early-return` would
  conflict with it if a user turns both on.

## Finding: no assignment to a `for` counter — SonarJS covers part of it

- **Claim**: `sonarjs/updated-loop-counter` ("Loop counters should not be assigned within the loop body") exists in
  4.2.2, is not deprecated, needs no types. Measured: it reports `i = 5` and `[i] = [3]` in the body, but not `i += 2`
  and not `i++`. eslint-plugin-sonarjs 4.2.2 is licensed `LGPL-3.0-only`; unicorn and functional are MIT.
- **Source**: `probe2.cjs`, `probe3.cjs`, `behave2.mjs`; `npm view eslint-plugin-sonarjs@4.2.2 license`.
- **Confidence**: high
  - Confidence note: measured
- **Why it matters here**: conflicts with ticket 12's line that SonarJS 4.2.2 lists no rule against assigning a `for`
  counter in its body: the rule exists but covers only plain and destructuring assignment. Taking it would add a third
  peer (against user story 23) and an LGPL dependency, and still leave compound assignment and `++`/`--` uncovered.

## Finding: `++`, `--`, `await` in `if`/`while`/`do` conditions — no named rule; a selector covers it

- **Claim**: no named upstream rule bans exactly these. `no-plusplus` (even with `allowForLoopAfterthoughts: true`)
  also reports `++` in ordinary statements, so it over-reaches; `sonarjs/no-nested-assignment` reports only `=`.
  `no-restricted-syntax` with `:matches(IfStatement, WhileStatement, DoWhileStatement) > :matches(UpdateExpression,
  AwaitExpression).test` and `… > .test :matches(UpdateExpression, AwaitExpression)` reported all four probed cases
  (`if (i++)`, `while (--i > 0)`, `do … while (i++ < 3)`, `if (await p)`) and left body `i++` and a `for` update
  alone. The descendant form would also report an `await` inside a callback in the condition (inferred).
- **Source**: `behave.mjs`.
- **Confidence**: high
  - Confidence note: for the probed cases
- **Why it matters here**: an upstream route exists but carries the merge problem above and cannot be a named
  opt-out; writing the rule keeps the name and the message.

## Finding: mutable state shared across calls — upstream rules cover parts

- **Claim**: measured on one sample: `unicorn/no-top-level-assignment-in-function` (new in unicorn 80, MIT, no types)
  reports a function assigning a module-level `let`, but not closure state in a factory (`let n` mutated by a returned
  arrow) and not a module-level `Map` mutated by `.set`. `functional/no-let` reports every `let`; with
  `allowInFunctions: true` it reports only the module-level `let`, and the closure counter passes.
  `functional/immutable-data` (needs types) targets object and array mutation; it was not probed. Unicorn 80.0.0's
  peer range is `eslint >=10.4`; functional 10.0.1's is `^9 || ^10`.
- **Source**: `probe3.cjs`, `behave.mjs`, `npm view … peerDependencies`.
- **Confidence**: high
  - Confidence note: high for the probed rules; low for `immutable-data` (not run)
- **Why it matters here**: no upstream rule reports closure state shared across calls; the module-level part is
  covered by unicorn, which would be a third peer.

## Assigned questions — answers

- Which upstream rule names still exist at the versions installed when the lint package is built. → All of them. At the installed ESLint 10.13.0 / typescript-eslint 8.73.0 and at `latest` 10.15.0 / 8.74.0, `no-labels`, `no-continue`, `no-fallthrough`, `eqeqeq`, `no-implicit-coercion`, `no-cond-assign`, `no-sequences`, `no-var`, `guard-for-in`, `no-restricted-syntax`, `@typescript-eslint/switch-exhaustiveness-check` and `@typescript-eslint/strict-boolean-expressions` exist and none is deprecated; the two typescript-eslint rules need type information; the rule sets did not change between the installed and latest versions (measured, `probe.cjs`, `behave2.mjs`). Caveats: four of them need non-default options for the spec's behaviour, `guard-for-in` does not ban `for...in` (only `no-restricted-syntax` does), and of the rules the package must write, only the `for`-counter rule has a partial upstream cover (`sonarjs/updated-loop-counter`, plain assignment only, LGPL).

## Dead ends

- Reading the repository's `node_modules` — not allowed by the brief; a scratch install of the same versions was used.
- `sonarjs/too-many-break-or-continue-in-loop` as a `break` ban — allows one `break` per loop.
- `unicorn/no-break-in-nested-loop` as a `break` ban — targets only nested loops and switches.
- `no-unreachable-loop` as a `return`-in-loop ban — reports only loops that can run at most once.
- `no-plusplus` for side-effect-free guards — bans `++` everywhere, not only in conditions.
- Rule metadata for SonarJS options — its rules expose no `meta.schema`, so option names were not read from metadata.
