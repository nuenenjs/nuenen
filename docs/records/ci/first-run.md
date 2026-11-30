# CI record: the first pushed run of the check workflow

The first run of `.github/workflows/check.yml` on GitHub Actions x64 Linux runners. It is the Linux measurement of
the `claude` CLI decisions, which were measured on Windows only, and the first Vitest Browser Mode run in this
workspace.

## Known locally

- Workflow: `.github/workflows/check.yml`, one job per Nx project (`calculus`, `tooling` at the time of writing) from
  `nx show projects --json`, plus `Check formatting`.
- Each project job runs `npm run check:targets -- -c ci --projects=<project>`.
- Pinned CLI: 2.1.327, read by `node tools/mod-types-hash.ts --version` from the first line of
  `.claude/mods/types-snapshot/claude-code/index.d.ts` and installed with `curl -fsSL https://claude.ai/install.sh |
  bash -s "$CLI_VERSION"` in the `tooling` job; the next step fails the job unless `claude --version` prints
  `2.1.327 (Claude Code)`.
- Chromium install command in the package jobs: `npm exec -- playwright install --with-deps --only-shell chromium`.
- Local run on Windows 11 on ARM64 of `npm run check:targets -- -c ci --projects=tooling`: exit 0; the four
  `claude plugin` commands of `tooling:test-mods` ran under 2.1.327.

## First pushed run

- lineage: the commits below are of the lineage before the 2026-11-30 history rewrite; their rewritten counterparts
  are b382d50 (for 2fdb98a) and 731e23d (for 889a767), and each run's page names the commit it checked out
- run: 46505836884 (commit 2fdb98a, 2026-11-30), then 46516031867 (commit 889a767, 2026-11-30) after fix task T029
- result: 46505836884 failed in `Check tooling` only (`List the projects`, `Check formatting` and `Check calculus`
  passed); 46516031867 passed every job
- claude --version: `2.1.327 (Claude Code)` in both runs; the `Require the pinned claude CLI` step passed
- test-mods: 46505836884 failed one test of `.claude/mods/oracle-guard/hooks/register.test.ts` (7 pass, 1 fail): its
  transcript fixtures were Windows-absolute literals, which the engine resolved against the mod folder on Linux
  (ENOENT); T029 builds them absolute for the running platform, and `tooling:test-mods` passed in 46516031867
- chromium install: `npm exec -- playwright install --with-deps --only-shell chromium` succeeded in `Check calculus`
  in 14 s (46516031867), downloading Chrome Headless Shell 159.0.8154.6
- cli install seconds: 11 (46505836884), 6 (46516031867), from the `Install the claude CLI` step's start and end
- left out: `tooling:test:ci` and `tooling:overlap:ci` ran their `ci` configuration and succeeded; Nx printed no
  task output for passing tasks, so the reason lines themselves are not in the log
- browser launch: `calculus:test-browser` passed on the runner; the launch is inferred from that pass, since Nx
  printed no task output for it
