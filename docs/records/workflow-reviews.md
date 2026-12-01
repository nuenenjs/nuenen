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

- code review: pending
- security review: pending
