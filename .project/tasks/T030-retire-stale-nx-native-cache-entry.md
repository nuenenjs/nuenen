---
id: T030
title: Move this checkout's stale Nx native-cache entry aside after every install on Windows
wave: 1
deps: [T004, T027]
status: pending
agent: null
base: null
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
