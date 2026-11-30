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

- run: pending
- result: pending
- claude --version: pending
- test-mods: pending
- chromium install: pending
- cli install seconds: pending (read from the `Install the claude CLI` step's duration in the run's job data)
- left out: pending
- browser launch: pending
