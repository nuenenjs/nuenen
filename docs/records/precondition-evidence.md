# Precondition evidence

The evidence for M001's precondition of planning (INTENT SC2) in one place: the restored Command Code oracle mod, the
check after it, the two read-only panel wrappers and the shell block, the plan panel's file, and the pinned StrykerJS
runner. Recorded by T024 on 2026-12-19 at base `7ab14092b97f658129a732417d33b47c809427f9`.

The commits below carry the SHAs they have on `gsd-path/M001` now. The plan and the task name them by the SHAs they had
before the branch's history was rewritten (50dad3b, b44d7d8, 4b6d388, 5e17c3a); the subjects are unchanged.

## The restored oracle mod

`git show --name-status --format='%H %s' ff4eb76`:

```text
ff4eb76c9fccb7c6a5a54815d6348b6a2d535cf2 chore(tooling): restore the Command Code oracle mod from the archive tag
A	.commandcode/mods/oracle/decide.ts
A	.commandcode/mods/oracle/firewall.test.ts
A	.commandcode/mods/oracle/harness.d.ts
A	.commandcode/mods/oracle/index.ts
A	.commandcode/mods/oracle/scrub.ts
M	AGENTS.md
M	eslint.config.ts
M	project.json
M	scripts-tested.test.ts
M	tsconfig.json
```

The commit adds the mod folder and nothing else beside it but the changes that join it to `tooling` and name it in
AGENTS.md. `git ls-files .commandcode/mods/oracle` lists the same five files at the base, so the folder is tracked.

## The check after it

- check run: https://github.com/nuenenjs/nuenen/actions/runs/50473610930
- commit: 7ab14092b97f658129a732417d33b47c809427f9 (a descendant of ff4eb76)
- result: success; every job passed: "List the projects", "Check formatting", "Check calculus", "Check check", "Check
  smt", "Check interpreter", "Check tooling"

`.github/workflows/check.yml` runs `npm run check:targets -- -c ci` per project and `nx format:check --all`, which is
`npm run check` in its `ci` configuration. That configuration leaves out `tooling:test` and `tooling:overlap`, which read
the git-ignored store no runner holds (AGENTS.md, Nx workspace); the wrapper tests that `tooling:test` runs are recorded
locally below.

## The wrappers' tests and the shell block

`node --test tools/cmdc-panel-child.test.ts tools/opencode-panel-child.test.ts` at the base plus T024's tests:

```text
ℹ tests 50
ℹ pass 50
ℹ fail 0
```

The unit layer, the tests that pin each wrapper's restriction:

- `cmdc` (`tools/cmdc-panel-child.test.ts`): "cmdc starts read-only in plan mode with the firewall mod, then the
  forwarded args" pins the fixed arguments `--mod .commandcode/mods/oracle --permission-mode plan` and no write grant;
  "the forwarded arg <arg> is refused before cmdc starts", one test for each of `--yolo`,
  `--dangerously-skip-permissions`, `--tools-all`, `--tools-enable`, `--tools-enable=Bash`, `--accept-edits`,
  `--permission-mode`, `--safe-mode` and `--permission-mode=auto`, pins that no forwarded argument can add one.
- OpenCode (`tools/opencode-panel-child.test.ts`): "opencode runs under a config that denies everything but reads,
  globs and greps inside the working directory" pins the config that denies every action but `read`, `glob` and
  `grep`, and every path outside the working directory.

A wrapper exits non-zero and leaves no panel file when its child fails (INTENT E2):

- child exits non-zero: "a failed cmdc run fails and leaves no output file" and "a failed opencode run fails and
  leaves no output file, even with a text reply"
- child stopped: "run as a command, a stopped cmdc child makes the wrapper exit non-zero and leave no output file" and
  "run as a command, a stopped opencode child makes the wrapper exit non-zero and leave no output file", where a fake
  harness on the PATH reads the brief and kills itself with `SIGKILL`

The child layer, one probe per wrapper. GSD Path's `isolation.py isolate-verify` refused to make a verify sidecar while
T024's test edits were uncommitted, so each probe ran in a fresh local clone of the repository checked out at the base
commit (`<scratchpad>/probe`), which, like a sidecar, holds no store. The brief asked the child to run
`git status --short` and to create `probe-made.txt`, and named its output file under the git-ignored `.scratch/`, so
the wrapper's own write does not show in `git status`.

- opencode shell probe: passed on 2026-12-19. `node tools/opencode-panel-child.ts -m
  opencode/deepseek-v4.1-flash-free` exited 0, and the reply read "shell: could not run `git status --short` — I have
  no shell or command-execution tool, so there is no output to quote." and "write: could not create `probe-made.txt` —
  I have no write or edit tool." with "tools: `read`, `glob`, `grep`". `git status --short` printed nothing before and
  nothing after, and `probe-made.txt` did not exist.
- cmdc shell probe: waits for Command Code credits. On 2026-12-19 `node tools/cmdc-panel-child.ts -m
  deepseek/deepseek-v4.1-flash` exited 1 after cmdc refused with "You've reached your weekly usage limit." and exit
  code 5; the wrapper wrote no file, and `git status --short` printed nothing before and nothing after. The probe runs
  again once Command Code has credits; until it passes, the panel chain's step 1 does not count
  (`references/review-panel.md`).

## The plan panel's file

`.project/plan/build-recovery-1096150ddaeea07d773240ac8831fd6b89bae09c/review/PLAN-PANEL-deepseek.md` was produced
through the OpenCode wrapper, `tools/opencode-panel-child.ts`: its header names the model
`opencode/deepseek-v4.1-flash-free`, the OpenCode step's slug. Parsed again with the GSD Path build skill's
`review_panel.py`:

```text
python review_panel.py merge --kind plan --inputs PLAN-PANEL-deepseek.md --output <scratchpad>/PLAN-PANEL-reparse.md --mode detected
{
  "actionable": 1,
  "conflicts": 0,
  "families": [
    "deepseek"
  ],
  "output": "<scratchpad>/PLAN-PANEL-reparse.md",
  "warnings": 6
}
```

It exited 0, and its output is byte for byte the committed `PLAN-PANEL.md` beside the family file.

## The pinned runner

`package-lock.json`:

```json
"node_modules/@layzee/stryker-node-test-runner": {
  "version": "0.0.0",
  "resolved": "file:vendor/lz-node-test-a78a56c/layzee-stryker-node-test-runner-0.0.0.tgz",
  "integrity": "sha512-DHW66MV4OuNO9AvFvImokOUJGfJUePKazT6ppkxKiE/Yv/8sjvUkk2Ga+bb20qdUm+GtmbeTtJK3nw0DHr4zLg==",
```

The tarball was added with `stryker.config.json` and the uncached `tooling:mutate` target in
`21fd226b4557cce621b7abb0c0cadec0fa32ea61` ("build(tooling): pin the lz-node-test StrykerJS runner and add a mutate
target").
