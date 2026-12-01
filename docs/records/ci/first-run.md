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

- lineage: the commit below is of the lineage before the 2026-11-30 history rewrite; its rewritten counterpart is
  731e23d (for 889a767), and b382d50 is the counterpart of 2fdb98a, the commit of the run that fix task T029
  replaced; the run's page names the commit it checked out
- run: https://github.com/nuenenjs/nuenen/actions/runs/46516031867
- commit: 889a767710b3ff8b13545b343e228e3d301a2e09 (rewritten counterpart 731e23d4b0b0ba50134d05acea9bb8a7f440c1fc)
- result: success
- longest job: 0.7 (`Check calculus` and `Check tooling`, 41 s each, from the jobs' start and end times in
  `gh run view 46516031867 --json jobs`)
- claude --version: `2.1.327 (Claude Code)`; the `Require the pinned claude CLI` step passed
- chromium install: `npm exec -- playwright install --with-deps --only-shell chromium` succeeded in `Check calculus`
  in 14 s, downloading Chrome Headless Shell 159.0.8154.6
- cli install seconds: 6, from the `Install the claude CLI` step's start and end

## First push with each task's output printed

The project jobs run `npm run check:targets -- -c ci --projects=<project> --output-style=static`, so the log holds
the output of every task, passing and cached ones included.

- run: https://github.com/nuenenjs/nuenen/actions/runs/46550325809
- commit: d4598d9266b79efff4536e74a4c69ca9bd4ddaf3
- result: success
- longest job: 0.6 minutes (`Check calculus`, 37 s, from the jobs' start and end times in
  `gh run view 46550325809 --json jobs`)
- left out: "tooling:test left out under the ci configuration: its tests read the git-ignored sealed store, which no CI checkout holds"; "tooling:overlap left out under the ci configuration: it compares text with the git-ignored sealed store, which no CI checkout holds"
- test-mods:
  - "claude plugin validate .claude/mods/oracle-scrub: exit 0"
  - "claude plugin test .claude/mods/oracle-scrub: exit 0"
  - "claude plugin validate .claude/mods/oracle-guard: exit 0"
  - "claude plugin test .claude/mods/oracle-guard: exit 0"
- browser launch: "✓  browser (chromium)  src/skip.test.ts (2 tests) 4ms"
