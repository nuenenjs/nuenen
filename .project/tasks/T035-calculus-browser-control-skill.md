---
id: T035
title: Create the calculus Browser Mode control skill with /lars-create-verification
wave: 1
deps: [T033]
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - .claude/skills/control-calculus-browser
  - AGENTS.md
  - .gitignore
  - .nxignore
---

# T035 — Create the calculus Browser Mode control skill with /lars-create-verification

## Context

T032's claim that its Chromium-only test file passes in Chromium needs a live verdict, and this
repository has no driver skill for `calculus`'s Vitest Browser Mode run. Lars ruled on 2026-12-01 ("1-2: OK") on two
recommendations of Claude's: (1) add this task to wave 1, have T032 use its `lars-verify` verdict for the Chromium-only
claim, and add a `/lars-maintain-verification` pass to T025 at milestone close; (2) allow local Browser Mode runs for
the control skill and `lars-verify`, limited to single test files of one package's browser project, while the full
`test-browser` target and mutation runs stay in CI, recorded in AGENTS.md beside the heavy-runs rule. The skill
lands as `.claude/skills/control-calculus-browser`, a project-local `control-<app>` skill (Lars's user-scope verification-skills
reference, at `$HOME/.claude/references/verification-skills.md`: names and roles, and the rules).

## Approach

- Run `/lars-create-verification` for `calculus`'s Vitest Browser Mode run. Read its contract before starting: the
  skill's `SKILL.md`, its generated-skill and tool-catalogue references (in
  `$HOME/.claude/skills/lars-create-verification/references/`), and the user-scope verification-skills reference. The skill name stays `control-calculus-browser`; never `verify`, `verify-*`
  or `check-*`.
- The tool catalogue does not cover Vitest Browser Mode, so the skill's "evidence or probe" rule applies. Probe in
  this repository first and record each command and result in Log:
  - whether Vitest's browser server port can be set from the command line (`browser.api.port`), with no edit to
    `packages/calculus/vitest.browser.config.ts`, which T023 owns;
  - whether Playwright's Chromium launch accepts a debug port that `playwright-cli attach --cdp` reaches;
  - whether watch mode keeps the browser open between runs.
  If attaching fails, the skill drives through Vitest alone and lists the gap under "not covered".
- Feature map by capability, for example "run one test file of calculus's browser project and read its result and
  console"; never one feature per test file, so a claim about a new test file (T032's) is covered by the same feature.
- Every local Browser Mode run is a single test file of `calculus`'s browser project (ruling 2). Never run the full
  `test-browser` target or StrykerJS locally. Do not edit any file under `packages/calculus`.
- Write the byte copies with `check-skill.ts --sync` and never edit them. Add `.gitignore` entries for the evidence
  and state folders and `.playwright-cli/` only if the repository lacks them, and a root `.nxignore` only if `--sync`
  reports that the `package.json` in the skill's scripts folder would break Nx with "no name provided"; probe or read, never guess. Report any
  other `[WARN] repo:` line in Log with the setting it names.
- Prove the skill once end to end per the skill's step 5, run `down` after every failed attempt, and record each
  command, its exit code and the evidence paths in Log, marking which claims are measured and which inferred.
- Add one line to AGENTS.md's Nx workspace section beside the heavy-runs bullet recording ruling (2) in the
  repository's own words, quoting Lars as `Lars, 2026-12-01: "1-2: OK"`.
- The `overlap` target scans `.claude/skills`, so run `node tools/source-overlap.ts .claude/skills/control-calculus-browser AGENTS.md`;
  in a worktree without the store it exits with ENOENT, so say so in Log and the orchestrator runs it in the primary
  checkout. Run `npm exec -- nx format:check --all` before reporting ready.
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses in the skill,
  its evidence notes or commit messages. Oracle firewall: never read, list, glob or search the git-ignored store;
  scope every search to the folder you mean.

## Interface contract

- None

## Intent coverage

- None

## Acceptance criteria

1. `.claude/skills/control-calculus-browser` is a control skill per `lars-create-verification`'s contract, and
   `check-skill.ts` exits 0 on it.
2. Log records the three probes (browser server port from the command line, the CDP attach, watch mode), and the skill
   lists every capability it could not reach under "not covered".
3. The feature map holds capability features, among them running one test file of `calculus`'s browser project and
   reading its result and console.
4. Log records the step 5 proof run: each command with its exit code and the evidence paths, the teardown check and
   the refusal proof included.
5. AGENTS.md's Nx workspace section has a line beside the heavy-runs bullet allowing local Browser Mode runs of single
   test files of one package's browser project for the control skill and `lars-verify`, with the full `test-browser`
   target and mutation runs left in CI, quoting `Lars, 2026-12-01: "1-2: OK"`.

## Verify

```bash
npm ci && node "$HOME/.claude/skills/lars-create-verification/scripts/check-skill.ts" .claude/skills/control-calculus-browser && rg -q 'Lars, 2026-12-01: "1-2: OK"' AGENTS.md
```

Heavy: no

## Log

- 2026-12-01 — created by planner
- 2026-12-01 -- revised by planner for the verification skills (Lars, 2026-12-01: "1-2: OK")
