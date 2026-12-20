# Workflow reviews

Every change to a GitHub Actions workflow gets a code review and a security review of its diff before it runs or
lands on `main`. One section per task that changes a workflow; each verdict line names the findings and their
dispositions, and no non-cosmetic finding stays open.

### .github/workflows/check.yml — T005

- code review: done 2026-11-30, /lars-review round 1 (thermos bug and quality reviewers, Opus at medium;
  open-code-review delegate-review in context). Fixed in T026: the CLI version written in two places (now read from
  the mod-types snapshot by `node tools/mod-types-hash.ts --version`), a hash that added nothing to the cache key
  (removed), pipefail and `jq -e` on the project list, `DISABLE_AUTOUPDATER`, `--only-shell` Chromium, the install
  timing lines. Declined with evidence in T026's Log: an exact-version compare change, pinning `install.sh`,
  splitting the tooling job, a composite action, an npm cache. Deferred: renaming the tool to `mod-types-check.ts`.
- security review: done 2026-11-30, /security-review on the branch: no findings; /security-audit:security-audit
  (guidance mode) on the final head: no concrete exploitable issue (push and workflow_dispatch need write access;
  `contents: read`, `persist-credentials: false`, no secrets; inputs reach shells only through `env`; actions pinned
  by commit SHA; the `curl | bash` install is a trust choice with a read-only token and no secret).

### .github/workflows/mutate.yml — T004

- code review: done 2026-11-30, /lars-review round 2 (thermos bug and quality reviewers, Opus at medium;
  open-code-review in context). Fixed in T028: the StrykerJS sandbox depth (blocker: `tempDirName` now
  `../../reports/mutation/calculus`), the unread `mutate` key in the browser config, one `mutate` command with
  `{args.config}`, the configuration in the artifact name, a failing listing step for `browser` without files,
  `--only-shell` Chromium. Declined with evidence in T028's Log: an `.mjs` Stryker config, failing
  `calculus:mutate` without `--mutate`.
- security review: done 2026-11-30, /security-review on the final head: no findings (the `configuration` choice
  input reaches shells only through `env` and jq only through `--arg`); /security-audit:security-audit (guidance
  mode): no concrete exploitable issue.

### .github/workflows/check.yml — T026

- code review: done 2026-11-30, /lars-review round 2 (as above). Fixed in T027: unknown arguments to
  `tools/mod-types-hash.ts` rejected, a folder without a version line compared and tested, the AGENTS.md bullet
  shortened, the comment above the version step removed. Declined with evidence in T027's Log: a runtime input to
  re-run the folder check, merging the three CLI steps, a more visible skip line.
- security review: done 2026-11-30, /security-review on the final head: no findings; /security-audit (guidance
  mode): no concrete exploitable issue.

### .github/workflows/check.yml — T027

- code review: done 2026-11-30, /lars-review round 3 (thermos bug and quality reviewers, Opus at medium;
  open-code-review in context): cosmetic only, declined (an extra argument after `--version` ignored, matters only
  with a second flag). Deferred: the 125-column AGENTS.md line, to the next change of that bullet.
- security review: done 2026-11-30, /security-review on the final head: no findings; /security-audit (guidance
  mode): no concrete exploitable issue.

### .github/workflows/mutate.yml — T028

- code review: done 2026-11-30, /lars-review round 3 (as above): cosmetic only. Fixed: the calculus mutation
  record's stale glob line (3fd8c18). Declined: a whitespace-only `files` input passing the browser guard (only a
  mistyped manual dispatch reaches it), the guard not catching files of a project without a browser configuration
  (the smaller fix round 2 proposed).
- security review: done 2026-11-30, /security-review on the final head: no findings; /security-audit (guidance
  mode): no concrete exploitable issue.

### .github/workflows/check.yml — T033

- code review: done 2026-12-01, thermos bug and quality reviewers (Opus at medium) and open-code-review
  delegate-review (2 of 2 reviewable files, no high or medium issue). Bug review clean: `--output-style=static` is a
  `run-many` choice in Nx 24.0.6 and reaches it through `npm run check:targets --`; no other workflow property
  changed. Quality review: minor and cosmetic only. Deferred to the next change of that AGENTS.md bullet (T035, which
  also lists AGENTS.md, landed without it, since its contract did not ask for it): reflowing the 151-column
  check-workflow line and dropping its sentence that repeats the comment beside the flag. Deferred until a
  third mod lands: a `tools/test-mods.ts` that prints the command it ran and its exit code, in place of the
  hand-written echo for each command. Declined: trimming the first-run record's lineage line (T019's Verify reads
  it), recasing the comment, rewording the record's "Known locally" line (accurate for the first run).
- security review: done 2026-12-01, /security-review scoped to commit 767005d: no findings (push trigger only,
  `contents: read`, `persist-credentials: false`, no secret or token in any step, so printing every task's output
  exposes nothing; the matrix value still reaches the shell only through `env`; the echoes print constant text);
  /security-audit:security-audit (guidance mode): no concrete exploitable issue.

### .github/workflows/check.yml — T023

Scope reviewed: `ab75311..964e4ff`, `.github/workflows/check.yml` and `tools/check-replay.ts` with its test and the
AGENTS.md bullet. The four reviews completed by 2026-12-19T09:59Z, before check run 50473610930 (created 09:59:27Z)
ran the change; this entry was written after that push.

- code review: done 2026-12-19, thermos bug and quality reviewers (Opus at medium) and open-code-review
  delegate-review. No blocker and no security finding. Bug review: nothing above minor. Quality review: three major
  maintainability findings, no safety finding. open-code-review: no high or medium finding. Open, carried by T056
  as milestone review findings 27, 28 and 29: the repeated target list and the `Record<string, ...>` lookup; piped
  output that leaves an empty step log when a pass is stopped; the second pass running after a failed first.
- security review: done 2026-12-19, /security-review (headless, Opus 5.5, no denials): no finding;
  /security-audit:security-audit diff review (headless offline reviewer, Opus 5.5, no denials): gate exit 0, 0
  findings, 0 blocking.

### .github/workflows/check.yml — T056

Scope: the `tooling`-only steps merged into one that installs the snapshot's exact `@anthropic-ai/claude-code`
version from the npm registry in place of piping `install.sh` into bash, and `--output-style=static` moved from the
workflow's call into `tools/check-replay.ts`.

- code review: pending
- security review: pending
