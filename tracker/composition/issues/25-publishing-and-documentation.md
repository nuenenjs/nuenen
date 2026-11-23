# Publishing and documentation

Type: grilling
Status: proposed
Blocked by: 16

## Question

How are the packages published and documented: versioning and release, the `ATTRIBUTION.md` beside each package, the
README claims checked by `oracle-reviewer`, and how the docs present the method (derivation first, checked against
proved)?

## Answer (proposed, 2026-11-23; Lars confirms)

The oracle settles none of this, because it is about this repository's releases, not the sources. Some of it is already
decided in `AGENTS.md`. The rest is Claude's recommendation. Releases are Lars's call, and publishing stays his gate.

**Already decided** (`AGENTS.md`):

- Each package is named `@layzee/dijkstra-<name>` (Lars, 2026-11-21).
- Each package has an `ATTRIBUTION.md` that credits each work it draws on once. It is added in the change that first
  draws on the work (Lars, 2026-11-21: "Attribution: OK"). A README may name Dijkstra, or another author, as the
  originator of a concept it implements.
- Every claim about a source comes from an oracle answer. Prose written from an answer passes `tools/source-overlap.ts`
  before it is committed.

**Versioning and release (recommendation):**

- Nx Release, the workspace's own tool, with independent versions per package and Conventional Commits driving the
  version bump and the changelog.
- Every package starts at 0.x. A 1.0 waits until `calculus`, `check` and `source` have each had a release in use.
- `engines` names Node.js 26.12 or later, the floor that `node:bench`'s `createRunner()` needs where a package uses
  it. The root `package.json` says 26.0 today.
- A release builds locally first: `nx release --dry-run`, then the full `npm run check`. Publishing to npm and pushing
  the tag wait for Lars's word each time.

**Documentation (recommendation):**

- Each package's README is reference. A tutorial is separate: it derives one function, an integer square root, from
  its specification first. Explanation pages carry the why, such as what "proved" means.
- Every result in the docs uses the spec's wording: "proved, of the lowered model" with its premises, "proved
  exhaustively over" a domain, "checked by sampling", and "refuted". No page calls a sampled or interpreted result
  proved.
- Each README that makes a claim about a source passes an `oracle-reviewer` gate against each entry it cites before
  its first release. A README changed later passes the gate again in that change.
- The `overlap` target gains each package's docs folder when the package lands. `AGENTS.md` already says so.
