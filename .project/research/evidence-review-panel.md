# Evidence — review-panel

<!-- Written by one researcher role. Consumed by the decider. -->

Dimension: review-panel
Questions assigned: How the `deepseek` panel runs through `cmdc -p -m deepseek/deepseek-v4.1-flash` as GSD Path's child command, with the Command Code oracle port loaded, for plan and wave panels. Measured 2026-11-23: `cmdc -p` reads the prompt from stdin, honours `-m`, prints only the reply and exits 0.

Sources opened: the gsd-path skill at `~/.claude/skills/gsd-path` (PLAN.md, BUILD.md,
references/dispatch.md, model-policy.md, reviewer-panel.md, build-native.md, scripts/dispatch_driver.py,
review_panel.py, model_policy.py, \_common.py, isolation.py, worktree_paths.py, templates/plan-panel.md,
wave-panel.md); `cmdc --help`, `cmdc mods --help`, `cmdc mods list`, `cmdc --list-models` (cmdc 1.92.0); the port on
tag `archive/command-code-arena` (`.commandcode/mods/oracle/index.ts`, `decide.ts`, `scrub.ts`); the spike record
`.scratch/spikes/cmdc-review-panel/RESULTS.md`. Measurements ran on 2026-11-23 between 18:55 and 19:03 local time,
from a session scratch folder `research-review-panel\`
(scripts `expand.py`, `run_child.py`, briefs `brief-1.md`, `brief-2.md`, raw output `call1.stdout`, `call2.stdout`).
Two paid `cmdc -p` calls were made, both on `deepseek/deepseek-v4.1-flash`, neither naming the store.

## Finding: Only the wave panel has a driver action; the plan panel has none

- **Claim**: `dispatch_driver.py` has a `panel` action for wave panels only (it reads `wave-N.cycleC` review files and
  merges with `--kind wave`); no action dispatches `review_plan_panel_<family>`. PLAN.md step 5 says to spawn one
  child per family "through the dispatch model-policy contract", and references/dispatch.md says every child is
  Claude Code's `Agent` tool with `general-purpose`, stopping if that is unavailable.
- **Source**: `scripts/dispatch_driver.py` (class `Panel`, argparse `panel` subparser, lines ~1796-1999 and ~2475);
  `PLAN.md` lines ~201-237; `references/dispatch.md` first bullet and last bullet.
- **Confidence**: high
  - Confidence note: read in source
- **Why it matters here**: a plan panel on DeepSeek cannot go through the native Agent tool (it runs Claude models
  only) nor through the driver; the orchestrator has to run `cmdc` itself in a disposable root and then call
  `review_panel.py merge --kind plan`. That departs from dispatch.md's "Agent tool only" wording, a conflict the
  decider has to accept or rule on.

## Finding: The wave panel runs through `dispatch_driver.py panel --child-command`, separate from `round` and `review`

- **Claim**: `round`, `review`, `panel` and `skeptics` each take their own required `--child-command`, so the build can
  run coders and the canonical reviewer on a Claude command and only `panel` on `cmdc`. `panel` takes
  `--advertised <comma slugs>`, `--parent-slug`, `--model-capabilities <json>`, `--model-overrides`, `--wait`,
  `--child-timeout`. It runs `review_panel.py resolve` with `--charter` when `.project/CHARTER.md` exists, and it
  excludes the parent's family and the canonical reviewer's recorded `effective_model` family.
- **Source**: `scripts/dispatch_driver.py` argparse block (~2434-2482) and `Panel.run`; `references/build-native.md`
  lines ~40-56.
- **Confidence**: high
- **Why it matters here**: the charter pre-approves Command Code spend for `review_panel` only, so `cmdc` must appear
  only on the `panel` call; passing it to `round` or `review` would also run coders and the canonical reviewer on
  DeepSeek.

## Finding: The child runs with cwd = a verify sidecar, gets the brief on stdin, and must write one file there

- **Claim**: each panelist gets its own `isolate-verify` sidecar (a Git worktree of the repository at the recorded
  review base, under `~/.gsd-path/projects/...` unless `GSD_PATH_WORKTREE_ROOT` is set). The driver starts the child
  with `cwd` = that sidecar and the brief file on stdin, then requires the file
  `.project/review/wave-<N>.cycle<C>.panel.<family>.md` inside the sidecar. A timeout or a non-zero exit blocks the
  child ("child exited N"); exit 0 without the file blocks it ("child wrote no file or collected file changed"). The
  file must parse under `review_panel.py` (heading `# Panel — wave `, `- Family:`, `- Model:`, `## Findings`, and
  `### F#` blocks or `- none`). Stdout is not used for the panel.
- **Source**: `dispatch_driver.py` `child_main`, `spawn_in_sidecar`, `collect_file`, `Panel.brief`;
  `worktree_paths.py` `worktree_path` (line ~76, ~133); `review_panel.py` `parse_family_artifact`.
- **Confidence**: high
- **Why it matters here**: the `cmdc` child must be able to write a file, and a sidecar holds only tracked files, so
  the git-ignored store is absent from it while committed files (AGENTS.md, `tools/`, and any committed
  `.commandcode/`) are present.

## Finding: The capability-based command line expands correctly and is checked for conflicts (measured offline)

- **Claim**: with the capabilities JSON below and the command
  `cmdc -p {model_args} {effort_args} --skip-onboarding --no-auto-update --max-turns 30 ... --mod <port>`,
  `model_policy.resolve` for role `review_panel` with the roster slug gives model `deepseek/deepseek-v4.1-flash`
  (source `task`) and effort `inherit`; `command_args` expands `{model_args}` to `-m deepseek/deepseek-v4.1-flash`
  and drops `{effort_args}`. A fixed `-m` beside the slot fails ("fixed model controls conflict"); a command without
  `{model_args}` fails ("explicit model requires a {model_args} slot"). `model_policy.py resolve` (native record) for
  `review_plan_panel_deepseek` with `--panel-family deepseek --panel-model deepseek/deepseek-v4.1-flash
  --exclude-family claude` returns `ready` with cli `-m deepseek/deepseek-v4.1-flash`.
- **Source**: measured with `expand.py` and `model_policy.py resolve` in the scratch folder; code in
  `model_policy.py` `resolve`, `command_args`, `validate_panel`.
- **Confidence**: high
  - Confidence note: measured
- **Why it matters here**: this is the exact contract the driver applies before launch; the legacy form
  `cmdc -p -m {model} ...` without `--model-capabilities` also works (the driver replaces `{model}`), but the slot
  form is the one model-policy.md documents.

## Finding: On Windows the driver launches `cmdc.CMD`, so arguments must avoid cmd.exe metacharacters

- **Claim**: `_common.resolve_argv(["cmdc", ...])` returns `~\.local\bin\cmdc.CMD`, and for
  a `.cmd` program it refuses any argument containing `% ^ & | < > " !` or a newline.
- **Source**: measured with `expand.py`; `_common.py` `resolve_argv`, `_CMD_METACHARACTERS` (line ~884).
- **Confidence**: high
  - Confidence note: measured
- **Why it matters here**: the `--mod` path and every other argument must be plain; the paths used here pass.

## Finding: `review_panel.py resolve` already returns the deepseek panel from the charter, before a PLAN.md exists

- **Claim**: with a stub PLAN.md that has no `review_panel` line, `resolve --charter .project/CHARTER.md --advertised
  deepseek/deepseek-v4.1-flash --parent-slug claude-opus-5-5 --exclude-family claude` returns `status: ready`, mode
  `named`, selected `deepseek` / `deepseek/deepseek-v4.1-flash`. A PLAN.md line `- review_panel: off` wins over the
  charter (`status: off`). Advertising no deepseek slug makes the named panel exit 2 ("named review_panel families are
  not advertised: deepseek").
- **Source**: measured with stubs `stub-plan.md`, `stub-plan-off.md`, `stub-intent.md` in the scratch folder;
  `review_panel.py` `parse_sources`, `resolve_panel`.
- **Confidence**: high
  - Confidence note: measured
- **Why it matters here**: the planner must leave PLAN.md's `review_panel` line absent or write `deepseek`;
  `off` silently disables the panel the charter asks for.

## Finding: Advertise exactly one deepseek slug, or the resolver picks a different model

- **Claim**: `families` over `deepseek/deepseek-v4-pro, deepseek/deepseek-v4.1-flash,
  deepseek/deepseek-v4.1-flash-fast, deepseek/deepseek-v4.1-flash-ultrafast` (all listed by `cmdc --list-models`)
  picks `deepseek/deepseek-v4.1-flash-ultrafast` as latest (highest version, then longest name).
- **Source**: measured `review_panel.py families`; `review_panel.py` `latest_slug`; `cmdc --list-models`.
- **Confidence**: high
  - Confidence note: measured
- **Why it matters here**: `--advertised` must be `deepseek/deepseek-v4.1-flash` alone, and the capabilities `values`
  list should hold only that slug, so the charter's model is the one that runs.

## Finding: In `-p` mode `write_file` needs `--yolo`; `accept-edits` and `--tools-enable write_file` do not unlock it

- **Claim**: call 1 (`--permission-mode accept-edits`) and call 2 (`--permission-mode accept-edits --tools-enable
  write_file`) both got `tool_hook_blocked` on `write_file`: "requires permissions. Use --yolo (or
  --dangerously-skip-permissions) to enable file writes and shell commands in print mode." Both runs still exited 0.
  In call 1 the model then wrote the file with the `powershell` tool, which ran; the file parsed under
  `review_panel.py merge --kind wave` (Actionable 0). In call 2 the brief forbade other tools and no file was written.
- **Source**: measured, `call1.stdout`, `call2.stdout` (NDJSON events `tool_hook_blocked`, `tool_completed`);
  `~/.commandcode/settings.json` has only `deny` rules, no `allow`.
- **Confidence**: high
  - Confidence note: measured, cmdc 1.92.0
- **Why it matters here**: a panelist cannot rely on `write_file` without `--yolo`; writing through the shell worked
  once but depends on the model choosing it, and the shell is a wider grant than a file write. Exit 0 with no file
  becomes a blocked child in the driver, not a silent pass.

## Finding: `--yolo` was refused by the Claude Code auto-mode classifier

- **Claim**: a `cmdc -p ... --yolo` launch from this session was denied by the auto-mode classifier
  ("Undermining Oversight"). Whether mod `beforeToolCall` hooks (the oracle port's guard) still run under `--yolo`
  was therefore not measured.
- **Source**: tool denial in this session, 2026-11-23 about 19:01 local time.
- **Confidence**: high
  - Confidence note: high that it was refused; the hook behaviour under `--yolo` is unknown
- **Why it matters here**: running the panel with `--yolo` needs Lars's explicit yes, and the firewall claim for that
  mode needs its own measurement first.

## Finding: The oracle port loads from `--mod` and from a project's `.commandcode/mods/`

- **Claim**: `cmdc mods list` run inside the store-free mirror lists `oracle · project ·
  .commandcode\mods\oracle\index.ts`, so cmdc auto-loads project mods from `<cwd>/.commandcode/mods/`. Calls 1 and 2
  loaded the port with `--mod <mirror>/.commandcode/mods/oracle` while cwd was a different folder, with no
  `mod_error` for it (the only `mod_error` was the user mod `auto-compact-context`). The spike measured the port's
  deny on a store path (RESULTS.md item 4).
- **Source**: measured `cmdc mods list`; `call1.stdout`, `call2.stdout`; spike RESULTS.md.
- **Confidence**: high
  - Confidence note: high for loading; the guard firing was measured by the spike, not here
- **Why it matters here**: either home works mechanically; what differs is upkeep and repository surface.

## Finding: The port needs a repository-shaped folder, and HEAD's `tools/source-overlap.ts` still fits it

- **Claim**: `index.ts` imports `../../../tools/source-overlap.ts` (`describeRuns`, `findRuns`, `handBackMinWords`,
  `loadCorpus`); `source-overlap.ts` finds the store relative to its own folder. HEAD's `tools/source-overlap.ts` is
  15 lines longer than the tag's and still exports all four names. `decide.ts` denies any tool argument matching the
  store-folder pattern for non-oracle agents, wherever the path points; the hand-back check (which loads the corpus)
  runs only on the `agent` tool for the oracle agent types.
- **Source**: `git show archive/command-code-arena:.commandcode/mods/oracle/{index,decide,scrub}.ts`;
  `git diff --numstat archive/command-code-arena HEAD -- tools/`; `rg` on HEAD `tools/source-overlap.ts`.
- **Confidence**: high
- **Why it matters here**: restored into the repository, the port finds the real `tools/` in every sidecar; a mirror
  outside it carries its own copy of `tools/source-overlap.ts`, which drifts from HEAD.

## Finding: Cost and speed of one trivial panel child

- **Claim**: call 1 took 27.6 s wall clock (23.5 s reported) and used 165,623 input tokens (146,048 cached) and 823
  output tokens over three turns; about 41k input tokens per turn are fixed load (user mods, plugins and skills).
  The model ran at effort `high` by default. Call 2 took 12.5 s.
- **Source**: measured, `result` lines of `call1.stdout` and `call2.stdout`.
- **Confidence**: medium
  - Confidence note: two trivial runs; a real panel reads a plan or a diff and costs more
- **Why it matters here**: sets `--child-timeout` and `--max-turns` scale; `--no-skills` or `--safe-mode` would cut the
  fixed load, but `--safe-mode` drops `--mod` (per `cmdc --help`), so it would drop the firewall.

## Finding: Recommended command line and capabilities

- **Claim**: the wave panel runs through `dispatch_driver.py panel` with the `cmdc` child command and capabilities
  JSON below, and the plan panel runs the same `cmdc` command from the orchestrator's shell in a disposable root; the
  write grant is the one open point.
- **Source**: the findings above (measured offline expansion, `run_child.py` calls 1 and 2, `review_panel.py` runs) and
  the gsd-path sources they cite.
- **Confidence**: medium
  - Confidence note: the expansion, launch, port loading and file validation were measured; the write grant and a
    full driver `panel` run were not.
- **Why it matters here**: this is the concrete command and capabilities file the build would pass for the charter's
  `deepseek` panel.

  **Wave panel** (driver): after `round` and `review` (on their own Claude child command) report
  `panel_required: true`, run

  ```text
  python3 -B <abs gsd-path>/scripts/dispatch_driver.py panel --repo <abs repo root> \
    --wave <N> --cycle <C> --advertised deepseek/deepseek-v4.1-flash --parent-slug <parent slug> \
    --model-capabilities <abs path outside the product tree>/cmdc-capabilities.json \
    --child-timeout 1800 \
    --child-command 'cmdc -p {model_args} {effort_args} --skip-onboarding --no-auto-update --max-turns 40 <write grant> --mod .commandcode/mods/oracle'
  ```

  with `cmdc-capabilities.json`:

  ```json
  {
    "host": "command-code",
    "model": {"field": "model", "values": ["deepseek/deepseek-v4.1-flash"], "args": ["-m", "{value}"]},
    "effort": {"field": "effort", "values": ["low", "medium", "high"], "args": ["--effort", "{value}"]}
  }
  ```

  `--mod .commandcode/mods/oracle` resolves against the sidecar, so it needs the port committed in the repository; with
  a mirror, use its absolute path instead. `<write grant>` is the open point: `--yolo` is the only flag that unlocks
  `write_file` in `-p` (measured), and the classifier refused it here, so it needs Lars's yes and a measurement that the
  port's hooks still fire under it. The alternative that needs no write grant is a small wrapper as the child command:
  it reads the brief from stdin, takes the path from the brief's `Write exactly this output file:` line, runs `cmdc -p`
  read-only with "reply with the file content only", and writes stdout to that path (inferred design, not built or
  measured). Measured so far: the command expands as shown, launches as `cmdc.CMD`, honours `-m`, loads the port,
  reads stdin, exits 0, and in accept-edits mode wrote a valid panel file only by using `powershell`.

  **Plan panel** (no driver action): run `review_panel.py resolve --plan <PLAN.md> --intent <INTENT.md> --charter
  .project/CHARTER.md --advertised deepseek/deepseek-v4.1-flash --parent-slug <slug> --exclude-family claude`; on
  `ready`, record the selection with `model_policy.py resolve --assignment review_plan_panel_deepseek --role
  review_panel --panel-family deepseek --panel-model deepseek/deepseek-v4.1-flash --capabilities
  <cmdc-capabilities.json> --record <abs record under the Git common dir>`, cut a disposable root (`isolation.py
  isolate-verify`), run the same `cmdc` command there with a plan-panel brief on stdin, validate and copy the family
  file, then `review_panel.py merge --kind plan --output <track>/review/PLAN-PANEL.md --mode named`. This runs `cmdc`
  from the orchestrator's shell, which references/dispatch.md does not describe (it names the Agent tool only).

  **Durable home of the port**: (a) restore `.commandcode/mods/oracle/` from the tag into the repository and commit it.
  Every sidecar then holds the port and the current `tools/`, the relative `--mod` works, and the project auto-load
  also picks it up. Cost: a new tracked folder that `eslint .` (the `tooling` lint target) and the overlap and
  AGENTS.md enforcement text must account for (inferred), plus Lars's call on adding a mod. (b) a mirror outside the
  repository (port + `tools/` + `AGENTS.md` copied from the tag, as the spike did). Cost: an absolute path in the
  command and a `tools/source-overlap.ts` copy that drifts from HEAD (already 15 lines behind), with no check that
  catches the drift.

  **Dry check now**: done without a PLAN.md: `review_panel.py resolve` against the real charter, the command
  expansion, the native model record, one `cmdc` child launched the way `child_main` does (file written, merged
  cleanly), and one showing the `write_file` permission gate. A full `dispatch_driver.py panel` run still needs a
  wave with a collected canonical review (not measured).

## Assigned questions — answers

- How the `deepseek` panel runs through `cmdc -p -m deepseek/deepseek-v4.1-flash` as GSD Path's child command, with the Command Code oracle port loaded, for plan and wave panels. Measured 2026-11-23: `cmdc -p` reads the prompt from stdin, honours `-m`, prints only the reply and exits 0. → The wave panel runs through `dispatch_driver.py panel --advertised deepseek/deepseek-v4.1-flash --model-capabilities <cmdc-capabilities.json> --child-command 'cmdc -p {model_args} {effort_args} --skip-onboarding --no-auto-update --max-turns 40 <write grant> --mod .commandcode/mods/oracle'`, with `cmdc` on `panel` only; the plan panel has no driver action, so the orchestrator runs the same command in an `isolate-verify` sidecar and merges with `review_panel.py merge --kind plan`; `write_file` in `-p` needs `--yolo` (refused by the classifier here), so the write grant, or a read-only wrapper that writes the reply, is the open point; details in the finding "Recommended command line and capabilities".

## Dead ends

- `--permission-mode accept-edits` for file writes in `-p` — `write_file` still blocked (measured, call 1 and 2).
- `--tools-enable write_file` — it enables withheld tools, but the block is a permission gate, not a withheld tool
  (measured, call 2).
- `--yolo` from this session — refused by the Claude Code auto-mode classifier; not retried or routed around.
- `--safe-mode` to cut the fixed token load — per `cmdc --help` it drops `--mod`, so it removes the firewall.
- Advertising every deepseek slug cmdc lists — the resolver picks `-ultrafast`, not the charter's model.
- Reading the port with `git show` unfiltered — the repository's `oracle-scrub` withholds output that names store
  paths; lines naming the store folder were filtered out, the code structure was readable.
