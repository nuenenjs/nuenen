# Evidence — stack

<!-- Written by one researcher role. Consumed by the decider. M001 milestone scope; the program-scope file of the same
     name is kept in git history. "Measured" marks a check run on 2026-11-30; everything else is read from source. -->

Dimension: stack
Questions assigned: Whether `test-mods`, which needs the `claude` CLI, is left out of the `ci` configuration like `test` and `overlap`, and what runner-side value the `claude --version` runtime input takes (Claude's reading of Lars's 2026-11-30 ruling, to confirm in planning).

Constraint received during the run (Lars, 2026-11-30, relayed verbatim by the coordinator): "You may install the
`claude` CLI globally in CI and later we can add the `anthropics/claude-code-action` GitHub Action with an OAuth token
for my personal Pro plan if needed (avoid spend if possible)".

## Finding: `test-mods` runs four `claude plugin` commands and reads nothing from the store

- **Claim**: `test-mods` is `claude plugin validate` then `claude plugin test` for each of `.claude/mods/oracle-scrub`
  and `.claude/mods/oracle-guard`, cached, with inputs `{projectRoot}/.claude/mods/**/*` and `{ "runtime": "claude
  --version" }`. The mod code it exercises does no file reads: the only imports under `.claude/mods/*/hooks/` are the
  local `paths.ts`, `claude-code` types and `claude-code/testing`; no `readFile`, `existsSync` or `readdir` appears.
- **Source**: `project.json:41-46`; Grep for `^import|readFile|existsSync|readdir` over `.claude/mods/**/hooks/*.ts`.
- **Confidence**: high
- **Why it matters here**: Lars's ruling leaves out the *store-dependent* targets; `test-mods` is not one, so leaving it
  out rests on the missing CLI alone, which Lars's new input says may be installed. "Left out the same way" is Claude's
  reading, not something the ruling's own criterion implies.

## Finding: `claude --version` and `claude plugin validate` run with no login and no credential (measured)

- **Claim**: With `CLAUDE_CONFIG_DIR` set to a new empty folder and `ANTHROPIC_API_KEY` and `CLAUDE_CODE_OAUTH_TOKEN`
  unset, `claude --version` printed `2.1.327 (Claude Code)` and exited 0, and `claude plugin validate
  .claude/mods/oracle-scrub` printed its report ("Validation passed with warnings") and exited 0. The run wrote
  `.claude.json` and `backups/` into the empty config folder. Whether either command made a network request was not
  measured, and Linux x64 (the same CLI) was not run.
- **Source**: local run on this Windows machine, Claude Code 2.1.327, 2026-11-30; `claude plugin validate --help`
  (its `--strict` flag says "Use in CI").
- **Confidence**: high
- **Why it matters here**: Installing the CLI on a runner needs no secret for these two commands, so this part of
  `test-mods` spends nothing.

## Finding: `claude plugin test` runs test files in a child of the binary; its no-login behaviour is unmeasured

- **Claim**: `claude plugin test [dir]` "Runs every *.test.ts and *.test.tsx under dir, each file in a child of this
  binary, in an environment like the one the mod's hooks run in", with a kit imported from `claude-code/testing`, and
  exits 1 on a failing test. Nothing in the help mentions a model call, a login or an API key. It was not run here
  (the brief forbids test runs while a timing-sensitive slot may be held).
- **Source**: `claude plugin test --help`, Claude Code 2.1.327; `.claude/mods/*/hooks/register.test.ts` imports.
- **Confidence**: medium
- **Why it matters here**: It is the one command of `test-mods` whose behaviour without a login was unknown; the next
  finding settles it.

## Finding: `claude plugin test` passes with no login and no credential (measured by the coordinator)

- **Claim**: With `CLAUDE_CONFIG_DIR` set to a new empty folder and `ANTHROPIC_API_KEY` and `CLAUDE_CODE_OAUTH_TOKEN`
  unset, `claude plugin test .claude/mods/oracle-scrub` ran 16 tests, all passing, in 0.62 s and exited 0, and
  `claude plugin test .claude/mods/oracle-guard` ran 8, all passing, in 0.56 s and exited 0. The only file written to
  the config folder was `.claude.json`. Network traffic was not measured, and Linux x64 was not run.
- **Source**: local run on this Windows machine by the research coordinator after the researcher returned, Claude Code
  2.1.327, 2026-11-30.
- **Confidence**: high
- **Why it matters here**: All four commands of `test-mods` run without a secret, so option B needs no credential and
  makes no model call.

## Finding: The official Linux install route is `install.sh`, which takes a pinned version; npm is deprecated

- **Claim**: The `anthropics/claude-code` README says "Installation via npm is deprecated" and gives `curl -fsSL
  https://claude.ai/install.sh | bash` for Linux. The script accepts one optional argument, `stable`, `latest` or an
  exact `X.Y.Z` version, downloads from `downloads.claude.ai/claude-code-releases/<version>/`, checks the binary's
  SHA-256 against that version's `manifest.json`, installs under `$HOME` (`~/.local/bin`), and refuses to run under
  `sudo` from a user shell but allows plain root (CI). The npm route still exists: `@anthropic-ai/claude-code` 2.1.332
  has `bin.claude`, a `postinstall`, and per-platform optional dependencies including
  `@anthropic-ai/claude-code-linux-x64`.
- **Source**: https://raw.githubusercontent.com/anthropics/claude-code/main/README.md;
  https://claude.ai/install.sh (read, not run); https://registry.npmjs.org/@anthropic-ai/claude-code/latest.
- **Confidence**: high
- **Why it matters here**: A workflow can install a pinned version (`bash -s 2.1.332`), so the runner's `claude
  --version` output is fixed by the workflow file, not by whatever is latest on the day.

## Finding: The Linux x64 binary is about 402 MB per install

- **Claim**: The 2.1.332 release manifest gives `linux-x64` a size of 402,325,736 bytes; the npm platform package
  `@anthropic-ai/claude-code-linux-x64@2.1.332` unpacks to 402,326,322 bytes in 4 files. Install time on a runner was
  not measured.
- **Source**: https://downloads.claude.ai/claude-code-releases/2.1.332/manifest.json;
  https://registry.npmjs.org/@anthropic-ai/claude-code-linux-x64/2.1.332.
- **Confidence**: high
- **Why it matters here**: Installing the CLI adds a ~400 MB download to every push's run unless the workflow caches it
  (for example with `actions/cache` keyed on the pinned version). Adding it as a root devDependency would put the same
  download into every local and CI `npm install`.

## Finding: A missing `claude` binary does not fail a `runtime` input; Nx hashes the shell's error text

- **Claim**: In Nx 24.0.6, `hash_runtime` runs the input through `sh -c` (`cmd /C` on Windows), ignores the exit code,
  and hashes stdout plus stderr; it errors only when the shell itself cannot start. On a runner without `claude`, `sh
  -c "claude --version"` exits 127 and its stderr is hashed, so `typecheck`, `lint` and `test-mods` still get a stable
  hash. The value is cached per command and environment within one hashing run. The exact Linux stderr text was not
  measured.
- **Source**: `packages/nx/src/native/tasks/hashers/hash_runtime.rs` and `packages/nx/src/native/utils/command.rs` at tag
  `24.0.6` in the local clone of `nrwl/nx` (installed version measured with `node -p
  "require('nx/package.json').version"` -> 24.0.6).
- **Confidence**: high
- **Why it matters here**: Whichever option is chosen, the runtime input does not break the `ci` run; with the CLI
  left out, the runner-side value is the shell's "not found" text, and with the CLI installed it is the pinned
  version's `--version` line.

## Finding: The runtime value matters on the runner only if the Nx cache is carried between runs

- **Claim**: `nx.json` has no Nx Cloud entry and no remote cache, so a fresh GitHub Actions runner starts with an empty
  local cache; the `claude --version` hash then affects only replays within one run, or across runs if the workflow
  restores `.nx/cache` itself.
- **Source**: `nx.json`.
- **Confidence**: high
- **Why it matters here**: The "runner-side value" question has a real effect only if the workflow caches `.nx/cache`;
  otherwise every target runs each time.

## Finding: A target without a `ci` configuration falls back to its default under `run-many -c ci`

- **Claim**: In Nx 24.0.6, `resolveConfiguration` uses the requested configuration only when the target has it and
  otherwise falls back to `defaultConfiguration` (or none), and `combineOptionsForExecutor` merges
  `target.configurations[config]` over `target.options`. So `nx run-many -t ... -c ci` runs inferred targets such as
  the packages' `lint` unchanged, and a `ci` configuration on `test`, `overlap` or `test-mods` can replace the
  `command` option, for example with one that prints the left-out target's name and reason. `inputs` and `cache` are
  target-level and do not change per configuration. Read from source, not run.
- **Source**: `packages/nx/src/tasks-runner/create-task-graph.ts` (`resolveConfiguration`) and
  `packages/nx/src/utils/params.ts` (`combineOptionsForExecutor`) at tag `24.0.6`.
- **Confidence**: high
- **Why it matters here**: This is how `test-mods` can match whatever `test` and `overlap` do under `ci`: the same
  `configurations.ci.command` pattern, so the run log names each left-out target as SC12 asks.

## Finding: `run-many --exclude` excludes projects, not targets

- **Claim**: The `exclude` option is described as "Exclude certain projects from being processed."
- **Source**: `packages/nx/src/command-line/yargs-utils/shared-options.ts` at tag `24.0.6`.
- **Confidence**: high
- **Why it matters here**: `tooling` is the root project holding `typecheck`, `lint`, `test`, `test-mods` and
  `overlap`; excluding it would also drop its `typecheck` and `lint`, which the ruling keeps. Leaving out single
  targets needs a `ci` configuration or a separate target list.

## Finding: `anthropics/claude-code-action` runs a model and is not needed for `test-mods`

- **Claim**: The action runs Claude Code on a prompt or an `@claude` mention. It authenticates with `anthropic_api_key`
  or `claude_code_oauth_token`; the OAuth token comes from `claude setup-token`, works on Pro, Max, Ultra, Team and
  Enterprise plans, and is stored as the repository secret `CLAUDE_CODE_OAUTH_TOKEN`. Runs with it use the
  subscription instead of API billing. The docs' examples grant `id-token: write` (needed for the action's default
  GitHub App authentication) with `contents: read` or `write`, and the quick setup installs the Claude GitHub App,
  which needs a repository admin. `test-mods` makes no model call, so it needs none of this.
- **Source**: https://code.claude.com/docs/en/github-actions (fetched through markdown.new);
  https://raw.githubusercontent.com/anthropics/claude-code-action/main/README.md;
  https://raw.githubusercontent.com/anthropics/claude-code-action/main/action.yml.
- **Confidence**: high
- **Why it matters here**: The action is the only option that spends (Lars's Pro plan usage); it adds a secret, a
  GitHub App and `id-token: write` to a public repository, for no gain to `test-mods`.

## Finding: A runner run needs no interactive session for `test-mods`; the mod types matter only to `typecheck`

- **Claim**: The mod engine writes `.claude-plugin/types/` only when an interactive session loads the mod (a headless
  run does not), and the types are git-ignored by a `.gitignore` inside each `types/` folder. `test-mods` does not read
  them; `typecheck` and `lint` do, through `tsc -p` and the `node tools/mod-types-hash.ts` runtime input, which prints
  `none` when no types exist. Lars ruled that `typecheck` runs against the types committed as a snapshot.
- **Source**: `AGENTS.md` (Nx workspace); `tools/mod-types-hash.ts:5,34-36`; Glob of `.claude/mods/**/*` (types and
  their `.gitignore` present, not tracked per `git ls-files .claude/mods`); `.project/ROADMAP.md:112`.
- **Confidence**: high
- **Why it matters here**: Installing the CLI on the runner would not need the interactive session that writes types;
  the snapshot handles `typecheck` independently of the `test-mods` choice.

## Options found (not decided)

| Option | What changes | Cost | Spend |
| --- | --- | --- | --- |
| A. Leave `test-mods` out under `ci`, like `test` and `overlap` | `configurations.ci.command` prints the target and its reason | Mod manifest checks and the two `register.test.ts` files run only locally; runner-side `claude --version` value is the shell's "not found" text | none |
| B. Install a pinned CLI with `install.sh <version>` and run `test-mods` unchanged | one install step adding `~/.local/bin` to `GITHUB_PATH` | ~400 MB download per run unless cached; install time unmeasured; `claude plugin test` with no login unmeasured; runtime value is the pinned version's line | none expected (no model call); all four commands measured with no login on Windows |
| C. Install through npm (`npm install -g @anthropic-ai/claude-code@<version>`) | same as B by the deprecated route | as B, plus a deprecated route; as a root devDependency it adds ~400 MB to every local install | none expected |
| D. `anthropics/claude-code-action` with `CLAUDE_CODE_OAUTH_TOKEN` | secret, GitHub App, `id-token: write` | adds credentials to a public repository; does nothing `test-mods` needs | Pro plan usage |

## Assigned questions — answers

- Whether `test-mods`, which needs the `claude` CLI, is left out of the `ci` configuration like `test` and `overlap`, and what runner-side value the `claude --version` runtime input takes (Claude's reading of Lars's 2026-11-30 ruling, to confirm in planning). → No source decides it; the evidence frames it. `test-mods` is not store-dependent (it reads no files), so the ruling's criterion does not require leaving it out; it needs only the `claude` binary, which Lars now allows installing globally in CI. All four of its commands ran with no login or credential (measured, Windows). Options A (leave out) and B (install a pinned CLI with `install.sh`) both spend nothing; D (`claude-code-action`) is the only one that spends and is not needed for `test-mods`. Runner-side value of the runtime input: under A, Nx hashes the shell's "not found" stderr, which neither fails nor changes between runs (Nx 24.0.6 source); under B, it is the pinned version's `--version` line. Either way it affects replays only if the workflow carries `.nx/cache` between runs, since the workspace has no remote cache. Sources: findings above.

## Dead ends

- `markdown.new` on https://code.claude.com/docs/en/setup — refused ("This URL pattern is not allowed for security
  reasons"); the GitHub Actions page on the same site was served. Install facts came from the `anthropics/claude-code`
  README and `install.sh` instead.
- `url-to-markdown.mjs` — fails to start: its `@mozilla/readability` dependency is not installed.
- A plain `curl` of the setup page's `.md` with a browser user agent — denied by the auto mode classifier; not retried.
- Tarball download size of `@anthropic-ai/claude-code-linux-x64` — the registry's HEAD response had no
  `Content-Length`; the manifest's unpacked size is reported instead.
- Running `claude plugin test` with no login — not attempted by the researcher, whose brief forbade test runs while
  another session might hold a timing-sensitive slot; the coordinator ran it afterwards (finding above).
