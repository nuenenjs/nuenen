# Publishing and documentation

Type: grilling
Status: resolved
Blocked by:

## Decision brief

Written 2026-11-23 by Claude from this ticket's own body; last revised 2026-11-23. It adds no finding and settles
nothing that the body does not. The brief is a cache of the ticket: where the two differ the body wins, except where a
correction here names the body claim it retires. Both directions are listed under `## Errata`.

### What is already settled

1. Attribution, overlap and sourcing rules come from `AGENTS.md`: an `ATTRIBUTION.md` per package, claims about a
   source only from an oracle answer, `source-overlap.ts` before a commit, and `oracle-reviewer` for a drafted
   document checked against a source.
2. `engines`: published packages and the plugin `>=26.0.0`, the workspace `>=26.12.0` (Lars, 2026-11-23).
3. Results in the docs use the spec's wording, "proved, of the lowered model" with premises (ticket 16).
4. Publishing to npm and pushing a tag wait for Lars's word each time.
5. The sources say nothing on any of this; it is this repository's own practice.

### What the decision turns on

| Versions    | A user sees                                          | A release publishes            |
| ----------- | ---------------------------------------------------- | ------------------------------ |
| Independent | Each package at its own version; ranges match them   | Only the packages that changed |
| Fixed       | Every package at one version, as Angular and NgRx do | Every package, changed or not  |

### What only Lars can decide

All five rows were decided by Lars on 2026-11-23; the answers are under `## Answer`.

1. **Versions: independent or fixed.** Recommendation: fixed while the family is 0.x. Most packages depend on
   `calculus`, and one version number is easier to match than eleven ranges; independent versions can follow at 1.0.
   The body recommended independent; this row is where Lars picks.
2. **Conventional Commits drive the bump and the changelog**, through Nx Release. Recommendation: yes; the repository
   already writes them.
3. **1.0 waits** until `calculus`, `check` and `lang-typescript` have each had a release in use. Recommendation: yes.
4. **The docs' shape**: each README is reference; one tutorial derives the integer square root from its specification;
   explanation pages carry the why. Recommendation: yes.
5. **The `contracts` docs** show the production setting of `nuenenRuntimeChecks` per bundler and recommend
   `'requires'`. Recommendation: yes.

Round table: all five rows are independent; round 1 takes them together.

### What belongs to other tickets

- [Ticket 27, "The package family's name and mark"](27-the-package-familys-name-and-mark.md): the names that get
  published.
- Ticket 26, "The plugin's shape", now ticket 01 of
  [the Claude Code plugin map](../../claude-plugin/issues/01-the-plugins-shape.md): how the plugin is released.

## Errata

- The package names and the check level (brief row 5; body, Decided, Already decided and Documentation): packages are
  named `@nuenen/<name>`, as `AGENTS.md` now says, and the level is `nuenenRuntimeChecks`, after ticket 27 renamed the
  family. Commits: "docs(tracker): brief ticket 27 and name the family @nuenen" and "docs(tracker): rename the check
  level to nuenenRuntimeChecks".

## Question

How are the packages published and documented: versioning and release, the `ATTRIBUTION.md` beside each package, the
README claims checked by `oracle-reviewer`, and how the docs present the method (derivation first, checked against
proved)?

## Answer (2026-11-23)

The oracle settles none of this, because it is about this repository's releases, not the sources. Some of it is already
decided in `AGENTS.md`. Lars decided the rest on 2026-11-23, answering the decision brief: "Q1: OK", "Q2: OK",
"Q3: OK", "Q4: OK. Documentation should target developer new to the domain and AI coding agents looking to use the
package(s).", "Q5: OK". Publishing stays his gate.

**Decided:**

- One fixed version for every package while the family is 0.x, through an Nx Release group; independent versions can
  follow at 1.0. This replaces the first recommendation, independent versions, kept below as the record.
- Conventional Commits drive the bump and the changelog.
- 1.0 waits until `calculus`, `check` and `lang-typescript` have each had a release in use.
- The docs' shape: reference READMEs, one tutorial that derives the integer square root, explanation pages.
- The docs' readers: developers new to the domain, and AI coding agents that want to use the packages. Neither is
  assumed to know the calculus.
- The `contracts` docs show the production setting of `nuenenRuntimeChecks` per bundler and recommend `'requires'`.
  The level was `dijkstraRuntimeChecks` until ticket 27, "The package family's name and mark", renamed it on
  2026-11-23.
  The documentation part builds on ticket 16, "How far proof reaches ordinary TypeScript", which Lars confirmed on
  2026-11-23.

**Already decided** (`AGENTS.md`):

- Each package is named `@nuenen/<name>` (Lars, 2026-11-23, on ticket 27). It replaced `@layzee/dijkstra-<name>`
  (Lars, 2026-11-21).
- Each package has an `ATTRIBUTION.md` that credits each work it draws on once. It is added in the change that first
  draws on the work (Lars, 2026-11-21: "Attribution: OK"). A README may name Dijkstra, or another author, as the
  originator of a concept it implements.
- Every claim about a source comes from an oracle answer. Prose written from an answer passes `tools/source-overlap.ts`
  before it is committed.

**Versioning and release (recommendation):**

- Nx Release, the workspace's own tool, with independent versions per package and Conventional Commits driving the
  version bump and the changelog.
- Every package starts at 0.x. A 1.0 waits until `calculus`, `check` and `lang-typescript` have each had a release in use.
- Decided (Lars, 2026-11-23: "`node:bench` should impact the `engines` floor of this repo but not for consumers of our
  packages and plugins."): a published package's and the plugin's `engines` stay at `>=26.0.0`, because no package
  runs `node:bench` outside its tests. The workspace's root `package.json`, which no one installs as a package, has
  `engines.node` `>=26.12.0` since 2026-11-23. `node:bench` was added in 26.9.0, but runs before 26.12.0 can
  misreport a failure (Lars's benchmarking notes); ticket 05, "Toolchain facts", gives 26.9 as the version that
  added the module.
- A release builds locally first: `nx release --dry-run`, then the full `npm run check`. Publishing to npm and pushing
  the tag wait for Lars's word each time.
- The alternative to independent versions is one fixed version for the whole family, as Angular and NgRx publish
  theirs (Claude's knowledge, not checked this session). Nx 24.0.6, the installed version, has release groups and
  version plans (`nx release --help`, measured); a fixed group is one setting. Fixed versions tell a user at a glance
  which packages go together, since most packages depend on `calculus`; they also publish a package whose code did not
  change. Independent versions publish only what changed, and a user matches versions through each package's
  dependency ranges.

**Documentation (recommendation):**

- Each package's README is reference. A tutorial is separate: it derives one function, an integer square root, from
  its specification first. Explanation pages carry the why, such as what "proved" means.
- Every result in the docs uses the spec's wording: "proved, of the lowered model" with its premises, "proved
  exhaustively over" a domain, "checked by sampling", and "refuted". No page calls a sampled or interpreted result
  proved.
- Each README that makes a claim about a source passes an `oracle-reviewer` gate against each entry it cites before
  its first release. A README changed later passes the gate again in that change.
- The `overlap` target gains each package's docs folder when the package lands. `AGENTS.md` already says so.
- The `contracts` docs show how a production build sets `nuenenRuntimeChecks` (ticket 20, "The shape of contract
  calls"): `define` for esbuild and Vite, `@rollup/plugin-replace` for Rollup, `globalThis` for Node.js without a
  bundler. They recommend `'requires'` and say that an unset level runs every check.
