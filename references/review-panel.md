# Review panel fallback chain

GSD Path's review panel gives the plan and each `full` or `deep` wave a second opinion from another model family.
Here that family is DeepSeek, and the model is DeepSeek V4.1 Flash. The panel only advises: the plan's structural
gate, the canonical wave reviewer and Lars's approval stay the gates.

Lars, 2026-11-30:

> Add project-scope rules/references about a fallback chain for the review panel in this order:
>
> - Command Code
> - OpenCode
> - Turned `off`

## The chain

Try each harness in this order at every panel run, and use the first that works:

| Step | Harness      | Model slug                          | Child command                         |
| ---- | ------------ | ----------------------------------- | ------------------------------------- |
| 1    | Command Code | `deepseek/deepseek-v4.1-flash`      | `node tools/cmdc-panel-child.ts`      |
| 2    | OpenCode     | `opencode/deepseek-v4.1-flash-free` | `node tools/opencode-panel-child.ts`  |
| 3    | Off          | none                                | none; the panel records a skip        |

Start at step 1 every time, so the panel returns to Command Code as soon as it works again.

Step 1 counts only after its shell probe passes: the `cmdc` child, asked to run a shell command and to create a file,
must reply that it cannot, and `git status --short` must read the same before and after (the `- cmdc shell probe: `
line in `docs/records/precondition-evidence.md`). A probe child once wrote through the shell while its file-write tool
was refused, so plan mode alone is not proof. Until that line records a pass, run the probe in place of the panel at
step 1 and go on to step 2; once it passes, step 1 runs the panel.

## When to move to the next step

- **At once**: the harness refuses for credits or billing (Command Code answered "insufficient credits" with exit
  10 on 2026-11-30), the slug is missing from the harness's model list (`cmdc --list-models`, `opencode models`),
  or the harness is not installed.
- **After three failed attempts**: a rate limit, a timeout or a server error. Wait about 1 minute before the second
  attempt and about 5 minutes before the third. A failed attempt is a non-zero exit from the child command, which
  writes no family file.

The retry counts and waits are Claude's defaults, not Lars's words.

## How each step reaches GSD Path

PLAN.md's Config holds `- review_panel: detected`. `review_panel.py resolve` then picks the panel from the slugs the
orchestrator passes in `--advertised`:

- Steps 1 and 2: advertise exactly that step's one DeepSeek slug, and pass the capabilities file and child command
  for that harness. Resolve returns `ready` with family `deepseek`.
- Step 3: advertise no slug. Resolve returns `skipped`, and GSD Path writes its skip receipt
  (`PLAN-PANEL.skipped.json` for the plan, `wave-N.cycleC.panel.skipped.json` for a wave) and goes on without a
  panel.

Never advertise a slug of another family: `detected` would seat it. With `- review_panel: deepseek` instead, a
missing DeepSeek slug makes resolve exit 2 and blocks the wave, which is why the plan uses `detected`.

Tell Lars in the next report which step each panel ran on, and why each skipped step failed.

## Spend

Command Code spend is pre-approved for `review_panel` only (`.project/CHARTER.md`). OpenCode's step uses the free
slug only. A paid DeepSeek key, through OpenCode or another harness, is not in the chain; adding one needs Lars's yes.

## The firewall at each step

- **Command Code**: the wrapper loads the oracle mod (`--mod .commandcode/mods/oracle`) and runs in plan permission
  mode. It forwards only `-m`, `--model` and `--effort`, each with its value, and refuses any other flag, so a flag
  the CLI adds later stays out until it is listed. The mod guards the child's tool calls, scrubs its shell, `glob`, `grep` and `read_directory` results, and
  checks oracle agents' reports, foreground and background, as AGENTS.md, Enforcement, describes.
- **OpenCode**: OpenCode loads no mod. The wrapper forwards only `-m`, `--model` and `--variant`, each with its value,
  and refuses any other flag, as the Command Code wrapper does. Its config denies every tool but read, glob and grep,
  denies reads of the store folder and of anything under it, and denies paths outside the working directory. Its glob
  and grep rules match the search pattern rather than a path, so the config cannot keep those two out of the store:
  the wrapper refuses to start in a working directory that holds the store folder. Run it in a GSD Path verify
  sidecar, a git worktree that holds no store. Run `node tools/source-overlap.ts <family file>` on its family file
  before `review_panel.py merge`.
