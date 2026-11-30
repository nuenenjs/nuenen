---
id: T030
title: Move this checkout's stale Nx native-cache entry aside after every install on Windows
wave: 1
deps: [T004, T027]
status: done
agent: build_T030
base: 0484cc4bb63a1bd7ebf204ac99685346b04efee2
worktree: null
task_branch: null
files:
  - tools/nx-native-cache.ts
  - tools/nx-native-cache.test.ts
  - package.json
  - AGENTS.md
---

# T030 — Move this checkout's stale Nx native-cache entry aside after every install on Windows

## Context

Nx 24.0.6 copies its native binding (`@nx/nx-win32-<arch>-msvc`) into a native file cache and loads it from there, so
that `node_modules` stays unlocked on Windows (the Nx repository's native loader, index.js and
native-file-cache-location.ts in its packages/nx/src/native folder, read at tag 24.0.6 in the local clone under
nrwl/nx). The entry is named `<nxVersion>-<first 12 hex of sha256(resolved binding path)>-<binding
file name>` and is fresh when its size equals the binding's and its mtime is not older. `npm ci` rewrites the binding
with the install time, so every install makes the entry stale; the next Nx process then copies a new file and renames it
over the entry, and when another live process (the Nx daemon, a plugin worker, the Nx MCP server) has the old entry
loaded, Windows refuses (`EPERM`), Nx prints "Warning: Failed to copy native module to cache after 1 attempt (EPERM).
Loading from original location instead." and loads the binding from `node_modules`. A daemon started in that state keeps
the binding in `node_modules` loaded and the next `npm ci` fails with `EPERM` on unlink of
`node_modules\@nx\nx-win32-arm64-msvc\nx.win32-arm64-msvc.node`. This failed T027's Verify twice (2026-11-30); the
orchestrator measured the cause with a holder process and a private `NX_NATIVE_FILE_CACHE_DIRECTORY` (3 of 3 runs
warned with a stale entry, 0 of 3 with a fresh one) and that Windows lets a loaded file be renamed but not replaced.
Lars, 2026-11-30, approving this workaround: "2: Try the workaround". An upstream fix is drafted but not filed.

## Approach

- `tools/nx-native-cache.ts`, run as the root `package.json` `postinstall` (`node tools/nx-native-cache.ts`): on Windows,
  find this checkout's entry and, when it is stale by Nx's own rule, rename it aside (a loaded file can be renamed), so
  the next Nx process copies a fresh entry into the free name. Also try to delete this entry's earlier moved-aside files,
  ignoring a file that is still loaded. Off Windows, or when the binding or the entry is missing, do nothing.
- Take the cache folder, the entry name and the freshness rule from Nx's source at the installed version, honouring
  `NX_NATIVE_FILE_CACHE_DIRECTORY` and `NX_SKIP_NATIVE_FILE_CACHE`. Prefer importing a function Nx itself exports for
  the cache location, if the installed package exports one, over restating it; whatever is restated gets a test that
  fails when Nx names its entry differently: load the binding through Nx in a child process with
  `NX_NATIVE_FILE_CACHE_DIRECTORY` set to a temporary folder (`tools/temp-dir.ts` exists) and assert that the entry the
  script computes is the file Nx created.
- An install must never fail because of this script: any error prints one warning line to stderr naming the error and
  exits 0. Keep the decision (stale or not, which files to move or delete) in functions the tests call on a temporary
  folder, apart from the code that reads the real paths.
- Add one short bullet to AGENTS.md's Nx workspace section saying what the postinstall does and why, in the repository's
  own words (`node tools/source-overlap.ts AGENTS.md` must stay clean, the `overlap` target checks it).
- The script lands in `tools/`, so `scripts-tested.test.ts` requires a `.test.ts` that imports it, and `tooling`'s
  `test` target runs it; `-c ci` leaves `tooling:test` out, so the tests run locally only.
- Proof against the real failure: the orchestrator's repro scripts are in its scratchpad,
  `<scratchpad>/nx-native-lock-repro.ts`
  and `nx-native-probe.ts` beside it (read them; do not edit them). Record in the Log what you ran and what it printed.
- Test-first with lz-tdd (`lz-tdd:lz-red`, `lz-tdd:lz-tpp`, `lz-tdd:lz-refactor`), one cycle per test, logged in the
  Log. Erasable TypeScript; no casts or `any`.
- Never run StrykerJS, `test-browser` or a full test suite locally. Never set `NX_DAEMON=false` or pass
  `--skip-nx-cache`. Run Nx as `npm exec -- nx`. Everything committed is public: no private names, local user paths or
  email addresses. Oracle firewall: never read, list, glob or search the git-ignored store.

## Interface contract

- None

## Intent coverage

- None

## Acceptance criteria

1. `npm ci` runs `node tools/nx-native-cache.ts` as the root `postinstall`; on Windows it moves this checkout's entry
   aside when the entry is stale and leaves a fresh entry alone; off Windows it does nothing; it never makes an install
   fail.
2. A test fails when Nx's entry name or cache folder stops matching what the script computes.
3. On Windows, an Nx command run after a second `npm ci`, while an Nx daemon started before it is still alive, loads
   the binding from the cache (no "Failed to copy native module" warning), and a third `npm ci` succeeds (Verify).
4. AGENTS.md's Nx workspace section states the postinstall and its reason.

## Verify

```bash
ls tools/nx-native-cache.ts tools/nx-native-cache.test.ts && rg -q '"postinstall": "node tools/nx-native-cache.ts"' package.json && npm ci && node --test tools/nx-native-cache.test.ts && npm exec -- nx show projects && npm ci && ! (npm exec -- nx show projects 2>&1 | rg -q 'Failed to copy native module') && npm ci
```

Heavy: no

## Log

- 2026-11-30 — created by the orchestrator from T027's Verify failures and the measured Nx native-cache cause, after
  Lars approved the workaround ("2: Try the workaround").
- 2026-12-01 — build_T030: implemented `tools/nx-native-cache.ts` (root `postinstall`), its test, and an AGENTS.md
  bullet. The cache folder comes from Nx's own exported `getNativeFileCacheLocationToDelete`
  (`nx/src/native/native-file-cache-location.js`, which honours `NX_NATIVE_FILE_CACHE_DIRECTORY`); the entry name and
  the freshness rule (same size, entry mtime not older) are restated from Nx's `src/native/index.js` at 24.0.6, and the
  test "the located entry is the file Nx writes in its native file cache" loads the binding through Nx in a child with
  a temporary cache folder and asserts the folder's only file is the computed entry (Windows only). A stale entry is
  renamed to `<entry>.stale-<ms>`; earlier `.stale-` copies of this entry are deleted, skipping any still held. Any
  error prints one `nx-native-cache:` line to stderr and the script exits 0.
  - Cycles (lz-red, lz-tpp, lz-refactor, one test each; red is the node:test fail-1 summary):
    1 missing entry: red not-implemented throw / green ({} -> constant) / refactor none.
    2 stale entry moved aside: red AssertionError movedAside undefined / green (unconditional -> if) / none.
    3 fresh entry kept: red AssertionError / green mtime condition added to the if / none.
    4 other size moved aside: red AssertionError / green size condition added / Extract Function `isFresh`.
    5 earlier copies deleted: red AssertionError / green (statement -> statements) list and unlink / none.
    6 held copy skipped: red EPERM thrown from unlink / green try-catch in `deletedIfFree` / none.
    7 off Windows does nothing: red not-implemented throw / green ({} -> constant) / none.
    8 Windows retires the located entry: red AssertionError / green platform and located branches / none.
    9 error becomes one warning: red EBUSY thrown / green try-catch with one-line warning / none.
    10 located entry matches Nx's file: red not-implemented throw / green `locateEntry` / none.
    11 `NX_SKIP_NATIVE_FILE_CACHE=true` locates nothing: red AssertionError / green early return / refactor: one
    `stalePrefix` for filtering and naming, `dir` hoisted.
  - Paused all runs 23:15-23:42 and again 23:43-23:48 local for another session's timing-sensitive heavy-lock slot, as
    the coordinator asked; one single-spec run happened at 23:43 before the second pause message arrived.
  - Verify (the task's command, verbatim with `npm.cmd`): exit 0, 11/11 tests. But the Nx daemon started by its
    `nx show projects` was not running after the next `npm ci` (measured with `nx daemon` twice: the daemon exits
    during an install), so the Verify alone does not hold a live process across the install.
  - Held-process proof (scratchpad `t030-held-proof.ts`: a holder loads the binding through Nx's default cache and
    stays alive): `npm ci` exit 0 and the entry renamed to `.stale-1796079787198`; then `nx show projects` exit 0 with
    no "Failed to copy native module" warning and a fresh entry copied; a second `npm ci` exit 0 with no EPERM; the
    held `.stale-` copy was kept. Control, the orchestrator's `nx-native-lock-repro.ts` (no postinstall in the path):
    stale `fellBack: true`, `--fresh` `fellBack: false`.
  - Measured: Nx's own `postinstall` loads the binding during `npm ci` before the root one, so without a holder the
    entry is already fresh when this script runs and it does nothing.
  - Not run here: `node tools/source-overlap.ts AGENTS.md` fails in this worktree with ENOENT because the git-ignored
    store is absent; the orchestrator must run it in the primary checkout. A missing binding package gives one warning
    line rather than silence (still exit 0). tsc, eslint and prettier on the changed files: clean.
- 2026-11-30 — orchestrator Verify (isolate gsd-path-task/T030): pass, exit 0; output tail:
  ```
  
  To address issues that do not require attention, run:
    npm audit fix
  
  To address all issues possible, run:
    npm audit fix --force
  
  Some issues need review, and may require choosing
  a different dependency.
  
  Run `npm audit` for details.
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run npx
  npm notice run nx show projects
  Calculating the project graph on the Nx Daemon
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  npm notice run postinstall
  npm notice run node tools/nx-native-cache.ts
  ```
