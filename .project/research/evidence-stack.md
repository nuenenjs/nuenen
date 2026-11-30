# Evidence — stack

<!-- Written by one researcher role. Consumed by the decider. -->

Dimension: stack
Questions assigned: How to pin lz-node-test's and stryker-playwright-runner's StrykerJS packages: both repositories mark them private at 0.0.0, unpublished (measured 2026-11-23, `npm view` 404), so pinning means a git commit, a packed tarball or a file reference.; Vitest 5 Browser Mode with Playwright's Chromium on Windows ARM64, and StrykerJS's Vitest runner with Browser Mode.; `@typescript-eslint/rule-tester` against ESLint 10 and TypeScript 6 pre-release versions.; Which packages to install for the first slice (`z3-solver`, fast-check, typescript-estree, Vitest 5 and its Browser Mode provider): none is installed at 538bb66 (`research/evidence-codebase.md`).

All probes ran on 2026-11-23 on this machine (Windows 11, `node -p process.arch` = `arm64`, Node.js 26.13.0, npm
12.2.0) in the scratch folder `research-stack/` of this session's scratchpad, never in the repository. "Measured"
marks a result of a command run; "inferred" marks a conclusion drawn from sources without a run.

## Finding: npm's git dependency form cannot select a package inside a monorepo

- **Claim**: npm's git URL grammar is `<protocol>://...<path>[#<commit-ish> | #semver:<semver>]` with no
  subdirectory part, and a git dependency whose repository uses `workspaces` is cloned, has all its dependencies
  installed, is built and packed as a whole; so `github:LayZeeDK/lz-node-test#<sha>` would install the root package
  `@layzee/source` (private, `workspaces: ["packages/*"]`), not `@layzee/stryker-node-test-runner`.
- **Source**: npm docs, package.json, "Git URLs as Dependencies" (fetched via markdown.new from
  `https://docs.npmjs.com/cli/v11/configuring-npm/package-json`); `LayZeeDK/lz-node-test/package.json`
  (root name `@layzee/source`, `workspaces`).
- **Confidence**: high
  - Confidence note: docs plus the root manifest; the git install itself was not run.
- **Why it matters here**: it rules out the "git commit" route for the charter's pinned lz-node-test and
  stryker-playwright-runner packages under npm, the workspace's package manager.

## Finding: the packages ship only a built `dist/`, which git does not hold, and the local `dist/` folders are stale

- **Claim**: every `@layzee/*` package in both repositories sets `main: ./dist/index.js` and `files: ["dist", ...]`;
  `dist` is git-ignored (`lz-node-test/.gitignore:4`); in-repo consumers read source through the custom condition
  `@layzee/source` (`node --conditions=@layzee/source`). The local `dist/index.js` of the node:test runner is dated
  2026-11-07 while its `src/` last changed 2026-11-11; the Playwright runner's is dated 2026-11-11 11:57 while its
  `src/` last changed 2026-11-11 12:05 (measured: `stat`, `git log -1 -- <pkg>/src`).
- **Source**: `packages/*/package.json` in `LayZeeDK/lz-node-test` (HEAD `a78a56c`) and
  `<sandbox>/stryker-playwright-runner` (HEAD `f39d8acd`); `git check-ignore -v`.
- **Confidence**: high
- **Why it matters here**: a `file:` link to the sibling checkout's package folder would load whatever `dist/` is
  lying there, not a commit; a pin must build at a named commit and capture the output.

## Finding: build-at-commit, `npm pack`, and a `file:` tarball dependency works and records an integrity hash

- **Claim**: at lz-node-test `a78a56c819b78edd21ba935523074512d99c4307` (pushed, `git ls-remote origin HEAD` matches;
  the GitHub repository is public), a fresh clone + `npm ci` + `nx build stryker-node-test-runner` + `npm pack
  --pack-destination` produced `layzee-stryker-node-test-runner-0.0.0.tgz` (58,728 bytes) although the package is
  `private: true`; `npm install -D ./vendor/<tgz>` wrote `"file:vendor/layzee-stryker-node-test-runner-0.0.0.tgz"` to
  `package.json` and `resolved` + `integrity: sha512-DHW66MV4...` to `package-lock.json`, and the package imported
  with exports `LzNodeTestTestRunner`, `strykerPlugins`, `strykerValidationSchema` (all measured).
- **Source**: commands run in the scratch clone `research-stack/lz-node-test` and consumer `research-stack/probe`;
  the same route is the one stryker-playwright-runner documents for outside consumers:
  `<sandbox>/stryker-playwright-runner/tools/packed-demo/README.md` and `oss\README.md:184,237`
  ("`file:<runner tarball>`", "tarballs from `npm pack`").
- **Confidence**: high
- **Why it matters here**: it is a working pin for the charter's "lz-node-test's StrykerJS packages, pinned", with
  the lockfile's integrity making a changed tarball fail the install.

## Finding: a tarball of a package with a sibling `@layzee/*` dependency needs the sibling tarball plus an override

- **Claim**: `@layzee/stryker-node-mutators` depends on `@layzee/stryker-mutator-core: "*"`; installing its tarball
  alone fails with `npm error 404` (measured); adding the core tarball as a `file:` dev dependency plus
  `"overrides": { "@layzee/stryker-mutator-core": "$@layzee/stryker-mutator-core" }` installs, and `npm ls` shows the
  nested copy `deduped` (measured). stryker-playwright-runner's mutator packages depend on
  `@layzee/stryker-mutator-install: "0.0.0"` the same way; the Playwright runner itself has no `@layzee/*` dependency.
- **Source**: scratch consumer `research-stack/consumer2`; `packages/*/package.json` of both repositories.
- **Confidence**: high
  - Confidence note: lz-node-test measured; stryker-playwright-runner inferred from its manifests.
- **Why it matters here**: the charter lets "lz-node-test's non-runner plugins and mutators" serve Node.js code;
  each such pin is a set of tarballs, not one.

## Finding: tarballs at a fixed 0.0.0 name collide across repacks

- **Claim**: every pinned package is version 0.0.0, so `npm pack` names every build the same
  (`layzee-<pkg>-0.0.0.tgz`); stryker-playwright-runner's packed-demo README warns that with a lockfile "npm would
  take each tarball's contents from its cache by the recorded integrity and install the old package after a repack".
- **Source**: `<sandbox>/stryker-playwright-runner/tools/packed-demo/README.md:30-33`; `npm pack` output above.
- **Confidence**: medium
  - Confidence note: documented by the sibling repo; not reproduced here.
- **Why it matters here**: inference: a vendored tarball should carry the source commit in its file name or folder
  so that a re-pin changes the `resolved` path as well as the integrity.

## Finding: Vitest 5.1.1, its Playwright provider and Playwright 1.65.1 are the current releases, and their peers fit the workspace

- **Claim**: `vitest@5.1.1` (latest) has engines `node ^22.12.0 || ^24.0.0 || >=26.0.0`, peers `vite ^6.4.0 || ^7.0.0 ||
  ^8.0.0`, `@types/node ^22.0.0 || >=24.0.0`, `@vitest/browser-playwright 5.1.1`; `@vitest/browser-playwright@5.1.1`
  peers `vitest 5.1.1`, `playwright *`; `playwright@1.65.1` is latest; `vite@8.3.8` is latest. A scratch `npm install`
  of vitest 5.1.1 + @vitest/browser-playwright 5.1.1 + playwright 1.65.1 resolved `vite@8.3.8` as the peer, with no
  peer-conflict error (measured).
- **Source**: `npm view <pkg> version dist-tags peerDependencies engines --json`; scratch `probe` install; Vitest's
  docs at tag `v5.1.1` (`docs/guide/browser/index.md:79,124-132`: `npm install -D vitest @vitest/browser-playwright`,
  `provider: playwright()`, `instances: [...]`).
- **Confidence**: high
- **Why it matters here**: the charter's "Vitest 5 with a Node.js project and a Browser Mode project on Playwright's
  headless Chromium" maps to these three packages; Vite comes in as a peer.

## Finding: Playwright has no Windows ARM64 browser build; it runs the x64 Chromium

- **Claim**: Playwright 1.65.1 maps every `win32` host to `win64` (`hostPlatform.ts:124-125`) and downloads
  `chrome-win64.zip` / `chrome-headless-shell-win64.zip` (registry lines 163, 198); `npx playwright install --dry-run
  chromium` on this machine printed the `win64` URLs for Chrome for Testing 159.0.8154.6 (measured).
  `chromium_headless_shell-1255`, the build Playwright 1.65.1 wants, is already present under
  `%LOCALAPPDATA%\ms-playwright`.
- **Source**: local clone `microsoft/playwright` at tag `v1.65.1` (`packages/utils/hostPlatform.ts`,
  `registry/index.ts`); dry-run output.
- **Confidence**: high
  - Confidence note: high for the mapping; inferred that the x64 build runs under Windows' x64 emulation, at a speed
    not measured here.
- **Why it matters here**: the Browser Mode project and any Stryker run over it pay emulation cost on this machine;
  stryker-playwright-runner's `docs/VERDICT.md:127` records its Playwright timings from the same Windows 11 arm64
  machine, so Chromium under Playwright does run here.

## Finding: the Vitest 5 Browser Mode run itself was not measured

- **Claim**: the Browser Mode probe (`vitest.config.ts` with a `node` project and a `browser` project, `playwright()`,
  `headless: true`, one `chromium` instance) is written in scratch `research-stack/probe` but was not run: the
  shared heavy-run lock was held (lz-oop, Docker CLI tests, to 19:14 local) with lz-gardening queued for an 80-minute
  run, so this session left the queue rather than wait.
- **Source**: `heavy-lock.ts status` / `acquire` exit 2 at about 18:00Z, 2026-11-23.
- **Confidence**: high
  - Confidence note: that it was not run.
- **Why it matters here**: Browser Mode on Windows ARM64 remains an unmeasured claim; the probe can be rerun with
  `npx vitest run` in that folder once the lock is free.

## Finding: StrykerJS 10.1.1's Vitest runner supports Browser Mode in code and tests; its docs say the opposite

- **Claim**: the runner has supported Browser Mode since `3d0296914` "feat(vitest): support browser mode (#4628)"
  (2023-11-30), with `309eb5bb3` (copy the setup file into the sandbox so Vite can serve it) and forcing
  `browser.screenshotFailures = false` per project (`vitest-test-runner.ts:225-231` at `v10.1.1`); it has an
  integration test `test/integration/browser-mode.it.spec.ts` and an e2e case
  `e2e/test/coverage-analysis/vitest.browser.config.js` using `@vitest/browser-playwright` with headless chromium.
  Yet `docs/vitest-runner.md:120` at `v10.1.1` and on `origin/master` still reads that Browser Mode "is not supported".
- **Source**: `stryker-mutator/stryker-js` at tag `v10.1.1` (`git log --grep=browser`, `git show`);
  prior-art note `<sandbox>/stryker-playwright-runner/docs/research/vitest-browser-mode-prior-art.md`
  (2026-10-26), which analyses the same code: one Vitest instance per Stryker worker, a fresh iframe per test file
  per run, Stryker forces `maxWorkers: 1`.
- **Confidence**: high
  - Confidence note: code and tests; conflict recorded, not resolved: the docs line is stale or the support is
    unofficial.
- **Why it matters here**: the charter's "StrykerJS's first-party Vitest runner for Vitest and Vitest Browser Mode" is
  backed by upstream code and tests, not by its docs.

## Finding: StrykerJS 10.1.1 added Vitest 5 support, but its own suite runs Vitest 4.1

- **Claim**: `v10.1.1` (tagged 2026-10-23) contains `10e2cca95` "feat(vitest-runner): support vitest v5 (#6214)",
  which matches Vitest 5's test-name separator when filtering tests, plus `cf5695e88` (#6269, collection failures
  reported instead of false survivors) and `6ad4adbe2` (#6246); the runner's peer is `vitest >=2.0.0`, but its dev
  dependencies are `vitest 4.1.11`, `@vitest/browser-playwright 4.1.11`. `@stryker-mutator/vitest-runner` latest is
  10.1.1 and `origin/master`'s last commit is 2026-10-29 (`gh api .../commits`), still on Vitest 4.1.12.
- **Source**: stryker-js clone at `v10.1.1` and `origin/master`; `npm view @stryker-mutator/vitest-runner`;
  GitHub PR #6260 body (a closed duplicate of #6214) describing the Vitest 5 false-survivor failure and its check
  against Vitest 2.1.9, 3.1.4, 4.1.11 and 5.0.5, with browser mode explicitly not run.
- **Confidence**: high
- **Why it matters here**: Vitest 5 under the Stryker runner is supported but outside the runner's own CI; Vitest 5
  Browser Mode under Stryker has no upstream test at all.

## Finding: open StrykerJS Vitest-runner issues touch this setup

- **Claim**: open on 2026-11-23: #6272 "@stryker-mutator/vitest-runner 10.1.1 + Vitest 5: --logLevel debug crashes
  with circular JSON"; #6329 "Vitest runner reports covered mutants as `NoCoverage` on Windows with `isolate: false`";
  #6233 "an unhandled error reads `[object Object]` in browser mode, and crashes the runner in node mode"; #6244
  "allow real repo root in each project's vite dev server for symlinked node_modules"; #6335 (bail race scores a
  killed mutant Survived).
- **Source**: `gh api search/issues` and `gh api repos/stryker-mutator/stryker-js/issues/<n>` (titles, state, dates).
- **Confidence**: high
  - Confidence note: high that they are open; their effect on this workspace is not measured.
- **Why it matters here**: Windows, Browser Mode and Vitest 5 are each named in an open runner bug; a first
  mutation run on a package should check for these symptoms before trusting a score.

## Finding: `@typescript-eslint/rule-tester` 8.73.0 runs under Vitest 5.1.1, ESLint 10.13.0 and TypeScript 6.0.3

- **Claim**: a scratch project with `@typescript-eslint/rule-tester@8.73.0`, `@typescript-eslint/utils@8.73.0`,
  `eslint@10.13.0`, `typescript@6.0.3` and `vitest@5.1.1`, with the hooks assigned in a `setupFiles` script as the
  docs show, passed an untyped and a typed (`projectService` with `allowDefaultProject`) `RuleTester.run` for a
  `LabeledStatement` rule: 8 passed, 1 skipped by design (measured). typescript-eslint's own repository at `v8.73.0`
  builds and tests with `eslint ^10.0.0`, `vitest ^5.0.3` and an override `typescript: npm:@typescript/typescript6@6.0.2`.
- **Source**: scratch `research-stack/probe/rules/`; `npx vitest run --project node --reporter=verbose`;
  `typescript-eslint/typescript-eslint` at `v8.73.0` (`pnpm-workspace.yaml:28-52`,
  `docs/packages/Rule_Tester.mdx:245-259`).
- **Confidence**: high
- **Why it matters here**: the lint spec's seam (typescript-eslint's RuleTester driven by Vitest) works at the
  workspace's versions.

## Finding: ESLint 10 and TypeScript 6 are no longer pre-releases, and `typescript@latest` is now 7

- **Claim**: `eslint` latest is 10.15.0 (workspace pins 10.13.0); TypeScript's 6.x line is `6.0.0-beta 6.0.1-rc 6.0.2
  6.0.3` with no 6.1; `typescript` `latest` is `7.0.2` and `beta` is `7.1.0-beta`. typescript-eslint 8.73.0 and
  8.74.0 (`parser`, `typescript-estree`, `rule-tester`) peer `typescript >=4.8.4 <6.1.0` and `eslint ^8.57.0 ||
  ^9.0.0 || ^10.0.0`; `typescript-estree` also has an optional peer `@typescript/native: npm:typescript@>=7.1.0-dev.20261009.1
  || >=7.1.0-beta <7.1.0-dev`, which the workspace's `@typescript/native` alias to `typescript@7.1.0-beta` satisfies.
- **Source**: `npm view typescript versions`, `npm view <pkg>@8.73.0 peerDependencies peerDependenciesMeta --json`.
- **Confidence**: high
- **Why it matters here**: an unpinned `npm install typescript` would fetch 7.0.2, outside typescript-eslint's peer
  range; the "pre-release" part of the question now applies only to TypeScript 7.1.

## Finding: `dependencyConstraints` strings mean "at least", and a range string silently skips the case

- **Claim**: `satisfiesDependencyConstraint` turns a string constraint `c` into the range `>=c` with
  `includePrerelease: true`; so `{ eslint: '10', typescript: '6' }` runs, `{ typescript: '7' }` skips under 6.0.3,
  and `{ eslint: '>=10' }` becomes `>=>=10` and skips with no error (all three measured); a range needs the object
  form `{ range: '...' }`.
- **Source**: `packages/rule-tester/src/utils/dependencyConstraints.ts` at `v8.73.0`; the probe's verbose output.
- **Confidence**: high
- **Why it matters here**: the lint spec relies on `dependencyConstraints` to skip cases outside a version range; a
  wrong spelling hides a test instead of failing it.

## Finding: the first slice's packages install cleanly on Windows ARM64 at these versions

- **Claim**: one scratch `npm install` of `vitest@5.1.1`, `@vitest/browser-playwright@5.1.1`, `playwright@1.65.1`,
  `fast-check@4.11.0`, `z3-solver@5.4.1`, `@typescript-eslint/typescript-estree@8.73.0`, `@typescript-eslint/parser@8.73.0`,
  `@typescript-eslint/utils@8.73.0`, `@typescript-eslint/rule-tester@8.73.0`, `eslint@10.13.0`, `typescript@6.0.3`,
  `@stryker-mutator/core@10.1.1` and `@stryker-mutator/vitest-runner@10.1.1` added 313 packages in 16 s with exit 0,
  and `npm ls` showed one `typescript@6.0.3` and one `vite@8.3.8` (measured). A Vitest Node.js project then ran a
  fast-check property test (measured). Latest versions: fast-check 4.11.0 (dependency `pure-rand ^8.0.0`), z3-solver
  5.4.1 (dependency `async-mutex ^0.3.2`, unpacked 40,107,066 bytes), typescript-estree 8.74.0.
- **Source**: scratch `research-stack/probe/package.json`, `npm install`, `npm ls`; `npm view` per package.
- **Confidence**: high
  - Confidence note: high for install; whether z3 runs is the pitfalls dimension's question and was not tested here.
- **Why it matters here**: answers which packages to add; the workspace lockfile already holds
  `@typescript-eslint/typescript-estree`, `parser` and `utils` at 8.73.0 (`package-lock.json:2578,2699,2750`), so
  pinning them at 8.73.0 adds no second copy, while 8.74.0 (rule-tester depends on `parser` and `typescript-estree`
  at its own exact version) would.

## Assigned questions — answers

- How to pin lz-node-test's and stryker-playwright-runner's StrykerJS packages: both repositories mark them private at 0.0.0, unpublished (measured 2026-11-23, `npm view` 404), so pinning means a git commit, a packed tarball or a file reference. → Not by git: npm's git form has no subdirectory and would install the private root package (npm docs). Not by a `file:` folder link: packages ship git-ignored `dist/`, and the local `dist/` folders are older than their `src/` (measured). The working route, measured for lz-node-test at `a78a56c`: clone at the commit, `npm ci`, `nx build <pkg>`, `npm pack --pack-destination`, then depend on `file:<path>.tgz`, which writes `resolved` and a sha512 `integrity` to the lockfile. Packages with `@layzee/*` siblings need each sibling's tarball and an `overrides` entry (measured). stryker-playwright-runner documents the same tarball route (`tools/packed-demo/README.md`). Inferred: put the commit in the tarball's path, since every build is named `-0.0.0.tgz`.
- Vitest 5 Browser Mode with Playwright's Chromium on Windows ARM64, and StrykerJS's Vitest runner with Browser Mode. → Packages and peers fit (vitest 5.1.1, @vitest/browser-playwright 5.1.1, playwright 1.65.1, vite 8.3.8; install measured). Playwright ships only x64 Windows browsers, so Chromium runs emulated on ARM64 (source and dry run). The Browser Mode test run itself was NOT measured: the heavy-run lock was taken (probe ready in scratch). StrykerJS 10.1.1's Vitest runner supports Browser Mode in code, integration and e2e tests although its docs say it does not (conflict recorded), and added Vitest 5 support (#6214) while its own suite still runs Vitest 4.1; open issues #6272, #6329 (Windows), #6233 (browser mode) and #6244 bear on this setup.
- `@typescript-eslint/rule-tester` against ESLint 10 and TypeScript 6 pre-release versions. → Works: rule-tester 8.73.0 ran untyped and typed cases under Vitest 5.1.1, ESLint 10.13.0, TypeScript 6.0.3 (measured), and typescript-eslint's own repository tests with ESLint 10, Vitest 5 and TypeScript 6.0.2. ESLint 10 and TypeScript 6 are released, not pre-releases; peer `typescript <6.1.0` excludes 7.x, and `typescript@latest` is 7.0.2. `dependencyConstraints` takes a minimum version string or `{ range }`; a range in the string form skips silently.
- Which packages to install for the first slice (`z3-solver`, fast-check, typescript-estree, Vitest 5 and its Browser Mode provider): none is installed at 538bb66 (`research/evidence-codebase.md`). → Measured to install together on this machine: `vitest@5.1.1`, `@vitest/browser-playwright@5.1.1`, `playwright@1.65.1` (Vite 8.3.8 arrives as a peer), `fast-check@4.11.0`, `z3-solver@5.4.1`, `@typescript-eslint/typescript-estree@8.73.0` (the version the workspace's typescript-eslint 8.73.0 already locks), and for tests `@typescript-eslint/rule-tester@8.73.0` and `@typescript-eslint/utils@8.73.0`; for mutation testing `@stryker-mutator/core@10.1.1` and `@stryker-mutator/vitest-runner@10.1.1` (add `@stryker-mutator/typescript-checker@10.1.1`, peer `typescript >=3.6`, if a checker is wanted; not installed in the probe).

## Dead ends

- `git clone` of the two repositories at their remotes' `HEAD`: not needed; both local checkouts are clean and in
  sync with `origin/main` (`git status -sb`), and both GitHub repositories are public (`gh repo view`).
- A git dependency on the `@layzee/*` packages: npm's git URL form has no subdirectory (npm docs); not attempted.
- Running the Vitest Browser Mode probe and a small Stryker Vitest run: blocked by the shared heavy-run lock (held
  by lz-oop, lz-gardening queued for 80 minutes); left the queue.
- `rule-tester` `dependencyConstraints: { eslint: '>=10' }`: skips the case silently (see Finding above).
- Searching local repositories for a Vitest Browser Mode setup that is known to have run on this machine: found ten
  projects listing `@vitest/browser-playwright` (for example `<sandbox>/nx22-3-angular21-0-vitest-browser-playwright`),
  but no record of a run, so none is cited as evidence.
- The Nx build in the scratch clone of lz-node-test replayed from cache ("2/2 hit") in a fresh clone with no Nx
  Cloud configured; where that cache lives was not traced.
