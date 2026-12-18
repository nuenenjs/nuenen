---
id: T047
title: Clear the fixable npm audit findings and migrate Nx to latest
wave: 7
deps: []
status: done
agent: build_T047
base: c33690e7a9640c2e545f71bc8ce2459ba390ecc5
worktree: null
task_branch: null
files:
  - package.json
  - package-lock.json
  - nx.json
  - eslint.config.ts
---

# T047 — Clear the fixable npm audit findings and migrate Nx to latest

## Context

Build repair before the wave 7 docs tasks, from the wave 6 cycle 1 review (plan-only recovery; Lars, 2026-12-05:
"1-2: OK", recorded in SYNTHESIS `## Settled`). AGENTS.md keeps Nx and its plugins on the `latest` dist-tag, moved with
`nx migrate`. The root `package.json` and `main` pin `nx`, `@nx/eslint` and `@nx/eslint-plugin` at 24.0.6; `latest` is
24.1.1, and the root lists no other `@nx/*` package. `npm audit` on 2026-12-18 reported 15 findings, 1 critical and 14
moderate. Measured that day against the registry:

- `cross-spawn` 7.0.6 (critical; needs 7.1.1 or later; dependents `eslint` and `execa` take `^7.0.6`, and 7.1.2
  exists): fixable.
- `semver` 7.8.5 (needs 7.8.6; `nx` 24.1.1 pins 7.8.6 and every other dependent's range admits it): fixable.
- `qs` 6.15.1 (needs 6.16.1 or later), pinned exactly by `typed-rest-client` 2.3.1 under `@stryker-mutator/core`,
  which takes `typed-rest-client@~2.3.0`; `typed-rest-client` 2.3.0 is outside its advisory range and takes
  `qs@^6.14.1`, and `qs` 6.17.2 exists: fixable, by npm's own report.
- `eslint` 10.13.0: fixed in 10.17.0, whose `minimatch@^11.0.5` admits a fixed `minimatch` (11.0.18 exists), as do
  `@eslint/config-array` and `@typescript-eslint/typescript-estree`.
- `minimatch` under `nx` and `@nx/devkit`: not fixable. Both pin exactly 11.0.8 at 24.1.1, inside GHSA-3924-r96c-gp9w
  (11.0.6 to 11.0.9), so the `nx` and `@nx/*` findings stay after the upgrade, against npm's claim that 24.1.1 fixes
  them.
- `minimatch` under `@stryker-mutator/core` (`~10.2.4`; every 10.2.x is affected): not fixable, and with it
  `@stryker-mutator/vitest-runner` and the vendored `@layzee/stryker-node-test-runner`.

## Approach

- Migrate from `main`'s versions, never from an installed later one (Lars's user-scope `nx-migrate.md` rule): check them
  with `git show origin/main:package.json`, then run
  `npm exec -- nx migrate latest --from=nx@24.0.6,@nx/eslint@24.0.6,@nx/eslint-plugin@24.0.6`. Read `migrations.json`
  and the `package.json` changes, and restore every exact pin the migrator wrote as a range. From the Nx 24.1.1
  sources (measured), expect: `nx` `24-1-0-replace-powerpack-conformance`; `@nx/eslint`
  `update-24-1-0-add-directive-checks-rule` and `update-24-1-0-migrate-to-eslint-v10`; and the package update
  `24.1.0-eslint-js`, which adds `@eslint/js@^10.0.0` to devDependencies because `eslint` is 10 or later. Inferred,
  not measured: the three migrations write nothing here (no powerpack package, no `@nx-depends-on` or
  `@nx-ignore-server-inputs` directive in tracked files, a flat config already on ESLint 10). Keep `@eslint/js` only if
  `eslint.config.ts` imports it (it does not today), pinned exactly and added to `nx.json`'s `eslintConfig`
  externalDependencies; otherwise remove it and say why in the Log.
- Run every listed migration with `npm exec -- nx migrate --run-migrations`; never pass `--exclude-applied-migrations`,
  which ignores `--from`. Inside Claude Code, Nx hands each migration's prompt and review steps to the agent: apply each
  one. Then delete `migrations.json`; it is not committed. Do not run an install in a worktree whose `node_modules`
  link to the main checkout.
- Pin `eslint` exactly at 10.17.0, then clear the rest with `npm audit fix`. Never `--force`, never an `overrides`
  entry, never a changed audit level or any other loosened gate. If a finding npm reports as fixable will not clear
  without one of those, stop and write `NEEDS-ORCHESTRATOR: <finding> — readings: <candidates>` in the Log.
- At landing, the build reruns the Verify of every earlier task that declares these files: T001, T004, T005, T007, T009,
  T012, T015, T016, T030 and T037. So keep `z3-solver` 5.4.1, `vitest` and `@vitest/browser-playwright` 5.1.1,
  `playwright` 1.65.1, `@stryker-mutator/core` and `@stryker-mutator/vitest-runner` 10.1.1, the `postinstall`,
  `check:targets` and `check` scripts, and exact pins (no `^` or `~`) on every `@nx/*` entry.
- Do not edit `.github/workflows/` (each workflow change needs its own code and security review) or AGENTS.md (its Nx
  line already says `latest`). Run `npm exec -- nx format:check --all` before handing back. Run Nx as `npm exec -- nx`;
  never pass `--skip-nx-cache` or set `NX_DAEMON=false`.
- Log: the `--from` command as run; each migration by id with the files it changed or "no change"; `npm audit`'s
  summary before and after; and each remaining finding with the reason it has no fix. A live `npm audit` belongs in
  the Log only, never in the Verify: the advisory feed changes, and later tasks rerun this Verify.
- Everything committed is public (AGENTS.md): no private names, local user paths or email addresses. Oracle firewall:
  never read, list, glob or search the git-ignored store; scope every search to the folder you mean.

## Interface contract

- None

## Intent coverage

- None

## Acceptance criteria

1. The root `package.json` pins `nx`, `@nx/eslint` and `@nx/eslint-plugin` at exactly 24.1.1 or later, and `eslint` at
   exactly 10.17.0 or later, and `package-lock.json` resolves those versions.
2. In `package-lock.json`, every package that depends on `cross-spawn`, `qs`, `semver` or `minimatch` resolves it outside
   the affected ranges (`cross-spawn` 7.0.0 to below 7.1.1, `qs` 2.2.5 to below 6.16.1, `semver` 7.0.0 to below 7.8.6,
   `minimatch` 7.0.0 to below 11.0.10). The only exceptions are `minimatch` under `nx`, `@nx/devkit` and
   `@stryker-mutator/core`, which have no fixed version within their ranges.
3. `migrations.json` is not in the tree, and the Log lists every migration `nx migrate` listed from 24.0.6 to 24.1.1,
   with its id and its result.
4. The Log gives `npm audit`'s summary before and after, and each remaining finding with its reason. No `overrides`
   entry was added, `--force` was not used, and no gate was loosened.
5. `calculus:lint` passes with the new `eslint` and Nx packages.

## Verify

```bash
set -e
(
ls package.json package-lock.json nx.json eslint.config.ts && test ! -e migrations.json && node -e 'const l=require("./package-lock.json").packages,d=require("./package.json").devDependencies,c=(a,b)=>{const x=a.split(/[.-]/).map(Number),y=b.split(/[.-]/).map(Number);for(let i=0;i<3;i++){if(x[i]!==y[i]){return x[i]-y[i]}}return 0},vuln={"cross-spawn":["7.0.0","7.1.1"],qs:["2.2.5","6.16.1"],semver:["7.0.0","7.8.6"],minimatch:["7.0.0","11.0.10"]},noFix={minimatch:["@stryker-mutator/core","nx","@nx/devkit"]},name=(p)=>p.slice(p.lastIndexOf("node_modules/")+13),res=(p,n)=>{for(;;){const k=(p?p+"/":"")+"node_modules/"+n;if(l[k]){return l[k].version}if(!p){return}const i=p.lastIndexOf("/node_modules/");p=i<0?"":p.slice(0,i)}},bad=[];for(const [p,e] of Object.entries(l)){for(const n of Object.keys({...e.dependencies,...e.optionalDependencies})){const r=vuln[n],v=r&&res(p,n);if(v&&c(v,r[0])>=0&&c(v,r[1])<0&&!(noFix[n]??[]).includes(name(p))){bad.push(p+" -> "+n+"@"+v)}}}for(const [n,v] of [["nx","24.1.1"],["@nx/eslint","24.1.1"],["@nx/eslint-plugin","24.1.1"],["eslint","10.17.0"]]){if(!/^[0-9]/.test(d[n])||c(l["node_modules/"+n].version,v)<0){bad.push(n+" "+d[n]+" is not an exact pin at "+v+" or later")}}if(bad.length>0){console.error(bad.join("\n"));process.exit(1)}' && npm ci && npm exec -- nx run calculus:lint
)
```

Heavy: no

## Log

- 2026-12-18 — created by planner (build repair before wave 7, plan-only recovery at base 4269427)
- 2026-12-18 — coder (build_T047), blocked. `npm audit` before: 15 vulnerabilities (14 moderate, 1 critical).
  `git show origin/main:package.json` holds `nx`, `@nx/eslint` and `@nx/eslint-plugin` at 24.0.6. Ran
  `npm exec -- nx migrate latest --from=nx@24.0.6,@nx/eslint@24.0.6,@nx/eslint-plugin@24.0.6`: it set the three to
  exact 24.1.1, added `"@eslint/js": "10.0.1"`, wrote `migrations.json` with `nx:24-1-0-replace-powerpack-conformance`,
  `@nx/eslint:update-24-1-0-add-directive-checks-rule` and `@nx/eslint:update-24-1-0-migrate-to-eslint-v10` (with an AI
  prompt under the untracked `tools/ai-migrations/`). Removed `@eslint/js` (`eslint.config.ts` does not import it) and
  pinned `eslint` 10.17.0. Then `npm exec -- nx migrate --run-migrations`, run inside Claude Code, started an agentic
  migrate run (`.nx/migrate-runs/20261218T224208-9a9a8cec/`), ran `npm install --ignore-scripts` and created commit
  b583ee2 "chore: [nx migration] checkpoint before running migrations" on `gsd-path/M001` (`package.json`,
  `package-lock.json`, this task file). No migration has run yet. Cause (Nx 24.1.1 source,
  `packages/nx/src/command-line/migrate/migrate-commits.ts`, `resolveCreateCommits`): an agentic or orchestrated run
  creates per-migration commits by default; `--no-agentic` (agentic off, no `--create-commits`) creates none.
- NEEDS-ORCHESTRATOR: the run committed b583ee2 on the branch, which a coder may not undo; how should the commit and the
  open agentic run be handled? — readings: (a) the orchestrator runs `git reset --soft c33690e` (working tree kept),
  and the redispatched coder reruns `npm exec -- nx migrate --run-migrations --no-agentic` (adding `--run-id=20261218T224208-9a9a8cec --start-fresh` if Nx refuses an active run) and applies the ESLint v10 prompt by hand; (b) keep b583ee2 and drive the agentic run on, letting Nx commit each migration, and fold the commits at landing.
- Orchestrator answer (2026-12-18): reading (a). The orchestrator ran `git reset c33690e` (mixed: HEAD back to the
  task base, working tree kept, b583ee2 left only in the reflog; it was never pushed). Rerun the migrations with
  `npm exec -- nx migrate --run-migrations --no-agentic --create-commits=false` (add `--run-id=<id> --start-fresh`
  only if Nx refuses an active run), apply each migration prompt by hand, and make no commit. Before handing back,
  delete `migrations.json` and the untracked `tools/ai-migrations/` (neither is in `files`), and record in this Log
  that the install inside the reverted run skipped `postinstall`.
- 2026-12-18 — coder (build_T047), resumed, ready. The install inside the reverted agentic run was
  `npm install --ignore-scripts` and skipped `postinstall`; the Verify's `npm ci` later ran it
  (`node tools/nx-native-cache.ts`) on the final lockfile. Nx refused a new run while the reverted one was active, so the
  migrations ran with `npm exec -- nx migrate --run-migrations --no-agentic --create-commits=false
  --run-id=20261218T224208-9a9a8cec --start-fresh`. It created no commit (HEAD stayed at c33690e). Migrations, from
  `--from=nx@24.0.6,@nx/eslint@24.0.6,@nx/eslint-plugin@24.0.6` to 24.1.1:
  - `nx:24-1-0-replace-powerpack-conformance`: no change.
  - `@nx/eslint:update-24-1-0-add-directive-checks-rule`: no change.
  - `@nx/eslint:update-24-1-0-migrate-to-eslint-v10`: generator pre-pass made no change. Its report gave "none" for
    every scan (no eslintrc configs, no eslintrc-only lint options, no plugin removed, no `/* eslint-env */` comments,
    no root dependency whose ESLint peer range excludes 10.17.0, `engines.node` `>=26.12.0` supported). Applied the
    prompt by hand: no section applied. `eslint --version` is v10.17.0; the root flat `eslint.config.ts` is the only
    config; no `packages/*/package.json` declares an ESLint plugin or config; `npm ls eslint` shows every plugin on
    10.17.0; `calculus:lint` passes. No file changed.
  - Package update `24.1.0-eslint-js` added `@eslint/js` 10.0.1; removed it, because `eslint.config.ts` does not import
    it, so `nx.json` keeps its `eslintConfig` inputs unchanged.
  `eslint` pinned exactly at 10.17.0, then `npm audit fix` (no `--force`, no `overrides`, no audit level changed). It
  moved `cross-spawn` to 7.1.2, `semver` to 7.8.6, `qs` to 6.17.2 (with `typed-rest-client` 2.3.0), and the
  `@eslint/config-array` and `@typescript-eslint/typescript-estree` copies of `minimatch` out of the affected range.
  `migrations.json` and `tools/ai-migrations/` deleted.
- `npm audit` before: 15 vulnerabilities (14 moderate, 1 critical). After: 10 vulnerabilities (6 low, 4 moderate), all
  from `minimatch` with no fix inside the declared ranges:
  - `minimatch` 11.0.8 under `nx` and `@nx/devkit`: both pin exactly 11.0.8 at 24.1.1, inside GHSA-3924-r96c-gp9w.
    This also flags `nx`, `@nx/devkit`, `@nx/js`, `@nx/workspace`, `@nx/eslint` and `@nx/eslint-plugin`. npm's only
    offered fix is `--force` back to `@nx/eslint` 24.0.6.
  - `minimatch` 10.2.6 at the root, from `@stryker-mutator/core` 10.1.1 (`~10.2.4`; every 10.2.x is affected). This
    also flags `@stryker-mutator/core`, `@stryker-mutator/vitest-runner` and `@layzee/stryker-node-test-runner`.
- Verify: pass (exit 0; `npm ci` ran `postinstall`; `calculus:lint` 1 task succeeded, run fresh).
  `npm exec -- nx format:check --all` exits 1 on 11 GSD Path review records this task did not touch
  (`.project/review/PLAN-PANEL.skipped.json` and ten `*.panel.skipped.json` files under `.project/plan/build-recovery-*/review/`).
  This task's files pass `prettier --check`.
- 2026-12-18 — orchestrator Verify (sidecar gsd-path-verify/task-t047-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m1 task: 1 succeeded, 1 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      25ms
    Cache:             1/1 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run calculus:lint
  ```
- 2026-12-18 — orchestrator regression Verify of T001 (sidecar gsd-path-verify/task-t047-verify): pass, exit 0; output tail:
  ```
  10 vulnerabilities (6 low, 4 moderate)
  
  To address all issues possible (including breaking changes), run:
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  @nuenen/source@ <gsd-worktree-root>/verify/task-t047-verify
  +-- @nuenen/smt@0.0.0 -> .\packages\smt
  | `-- z3-solver@5.4.1 deduped
  `-- z3-solver@5.4.1
  
  31:- unsat: yes
  32:- sat with a model: yes (x = 7, y = 3)
  33:- unknown with reason timeout: yes
  34:- clean exit after killThreads: yes
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  ```
- 2026-12-18 — orchestrator regression Verify of T004 (sidecar gsd-path-verify/task-t047-verify): pass, exit 0; output tail:
  ```
  packages/calculus/stryker.config.json
  
  added 580 packages, and audited 585 packages in 6s
  
  115 packages are looking for funding
    run `npm fund` for details
  
  10 vulnerabilities (6 low, 4 moderate)
  
  To address all issues possible (including breaking changes), run:
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx show project calculus --json
  ```
- 2026-12-18 — orchestrator regression Verify of T005 (sidecar gsd-path-verify/task-t047-verify): pass, exit 0; output tail:
  ```
  ℹ pass 8
  ℹ fail 0
  ℹ cancelled 0
  ℹ skipped 0
  ℹ todo 0
  ℹ duration_ms 472.1068
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      7.3s
    Cache:             0/6 hit (0%)
    Critical path:     7.1s (1 task)
    Recoverable time:  198ms (3% of the run)
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run check:targets
  npm notice run nx run-many -t typecheck lint test test-browser test-mods overlap public-paths -c ci --projects=tooling
  ```
- 2026-12-18 — orchestrator regression Verify of T007 (sidecar gsd-path-verify/task-t047-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m6 tasks: 6 succeeded, 1 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      4.3s
    Cache:             1/6 hit (17%)
    Critical path:     4.3s (1 task)
    Recoverable time:  48ms (1% of the run)
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus check
  ```
- 2026-12-18 — orchestrator regression Verify of T009 (sidecar gsd-path-verify/task-t047-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      9.1s
    Cache:             0/3 hit (0%)
    Critical path:     9.0s (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p smt
  npm notice run npx
  npm notice run nx show project smt --json
  ```
- 2026-12-18 — orchestrator regression Verify of T012 (sidecar gsd-path-verify/task-t047-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      29ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-18 — orchestrator regression Verify of T015 (sidecar gsd-path-verify/task-t047-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      2.5s
    Cache:             0/3 hit (0%)
    Critical path:     2.4s (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p interpreter
  npm notice run npx
  npm notice run nx show project interpreter --json
  ```
- 2026-12-18 — orchestrator regression Verify of T016 (sidecar gsd-path-verify/task-t047-verify): pass, exit 0; output tail:
  ```
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      30ms
    Cache:             3/3 hit (100%)
    Critical path:     1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p check
  ```
- 2026-12-18 — orchestrator regression Verify of T030 (sidecar gsd-path-verify/task-t047-verify): pass, exit 0; output tail:
  ```
  115 packages are looking for funding
    run `npm fund` for details
  
  10 vulnerabilities (6 low, 4 moderate)
  
  To address all issues possible (including breaking changes), run:
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx show projects
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  ```
- 2026-12-18 — orchestrator regression Verify of T037 (supersedes T002) (sidecar gsd-path-verify/task-t047-verify): pass, exit 0; output tail:
  ```
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  
  [7m[1m[32m NX [39m[22m[27m  [32m3 tasks: 3 succeeded, 3 cached[39m
  
  
  [2mRe-run with --output-style=static to inline logs.[22m
  
    Run duration:      45ms
    Cache:             3/3 hit (100%)
    Critical path:     <1ms (1 task)
    Recoverable time:  <1ms
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx run-many -t typecheck lint test -p calculus
  npm notice run npx
  npm notice run nx show project calculus --json
  ```
- 2026-12-18 — orchestrator regression Verify of T002 retired: superseded by T037
