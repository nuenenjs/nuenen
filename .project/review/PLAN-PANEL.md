# Plan panel

Mode: detected
Families: deepseek
Actionable: 1
Warnings: 2
Conflicts: 0

## Actionable

- high / criterion — Wave 9 / T037 / acceptance 3
  evidence: .project/tasks/T037-check-targets-replaces-t002-verify.md:63
  found: AC3 requires `package.json` to be byte-identical to its state at the task's base, and the Approach says "Leave package.json byte-identical", but the frontmatter lists `package.json` under `files` (line 13) and the Verify (line 68) only greps its contents. A coder can reformat `package.json`, add a field, or change an unrelated version and still pass every `rg`; AC3 is never checked. Because the task changes no product file, the Verify also passes on the pre-existing tree if the task is skipped, and the only landing-specific claim is the unchecked AC3.
  fix: remove `package.json` from `files` (the task lands only its task-file Log, which the build already commits) and add a Verify check that `package.json` is unchanged from the base, e.g. `test -z "$(git diff --name-only HEAD^ -- package.json)"`; update the Wave 9 table's T037 `Files` cell to `—`. If the task must declare a file for Verify propagation, state that separately and do not call it a change.
  source: PLAN-PANEL-deepseek.md

## Warnings

- medium / criterion — Wave 9 / T036 / acceptance 4 and 5
  evidence: .project/tasks/T036-fix-wave-1-cycle-1.md:77
  found: AC5 requires the new block to land reading `pending` (the mutation record contract's shape), and AC4 requires the record to gain a Browser Mode block carrying a `- chromium-only test:` line. The third subshell only counts `- chromium-only test:` lines (`-ge 2`) and never checks the new heading or that its line is `pending`; the existing "Browser Mode config, rerun after T032" block already supplies one such line, so a coder can append the passed line at landing (or a stray duplicate) and the Verify passes. AC4's "second Browser Mode block" is also wrong: the record already has two Browser Mode blocks (the original and the rerun after T032), so the new one is the third overall/second rerun, and no check proves a block was added.
  fix: add `rg -q '^## Browser Mode config, rerun after T036$'` and `rg -q '^- chromium-only test: pending$'` (and `^- result: pending$` if the block carries it) to the third subshell, keep T025's exact passed-line check for the post-fill state, and correct AC4's "second" to "new" (or "third") Browser Mode block.
  source: PLAN-PANEL-deepseek.md

- medium / criterion — Wave 9 / T036 / acceptance 6; T025 / acceptance 3
  evidence: .project/tasks/T036-fix-wave-1-cycle-1.md:58
  found: AC6 requires every `  - survivor:` line in the record, "those of this task's browser rerun included", to carry a disposition. The third subshell's equality check (line 77) runs at T036's landing, when the new browser block has no survivor lines (it lands pending), so it proves only the 12 existing Node.js-block survivors. After the orchestrator fills the new block, no Verify checks survivor dispositions: T025's post-fill Verify (T025:57) checks `- result: success`, no `: pending`, and the exact chromium-only line, but not the survivor lines, so a new survivor without a disposition (or a missing survivor line) can close the milestone.
  fix: repeat the survivor equality check in T025's Verify, which runs after the fill, and have T036's Approach require the orchestrator to write each new survivor in the same shape; keep the landing check for the existing lines.
  source: PLAN-PANEL-deepseek.md

## Conflicts

- none

## By family

# Plan panel — deepseek

- Family: deepseek
- Model: opencode/deepseek-v4.1-flash-free

## Findings

### F1
- Severity: high
- Kind: criterion
- Criterion: Wave 9 / T037 / acceptance 3
- Evidence: .project/tasks/T037-check-targets-replaces-t002-verify.md:63
- Found: AC3 requires `package.json` to be byte-identical to its state at the task's base, and the Approach says "Leave package.json byte-identical", but the frontmatter lists `package.json` under `files` (line 13) and the Verify (line 68) only greps its contents. A coder can reformat `package.json`, add a field, or change an unrelated version and still pass every `rg`; AC3 is never checked. Because the task changes no product file, the Verify also passes on the pre-existing tree if the task is skipped, and the only landing-specific claim is the unchecked AC3.
- Fix direction: remove `package.json` from `files` (the task lands only its task-file Log, which the build already commits) and add a Verify check that `package.json` is unchanged from the base, e.g. `test -z "$(git diff --name-only HEAD^ -- package.json)"`; update the Wave 9 table's T037 `Files` cell to `—`. If the task must declare a file for Verify propagation, state that separately and do not call it a change.

### F2
- Severity: medium
- Kind: criterion
- Criterion: Wave 9 / T036 / acceptance 4 and 5
- Evidence: .project/tasks/T036-fix-wave-1-cycle-1.md:77
- Found: AC5 requires the new block to land reading `pending` (the mutation record contract's shape), and AC4 requires the record to gain a Browser Mode block carrying a `- chromium-only test:` line. The third subshell only counts `- chromium-only test:` lines (`-ge 2`) and never checks the new heading or that its line is `pending`; the existing "Browser Mode config, rerun after T032" block already supplies one such line, so a coder can append the passed line at landing (or a stray duplicate) and the Verify passes. AC4's "second Browser Mode block" is also wrong: the record already has two Browser Mode blocks (the original and the rerun after T032), so the new one is the third overall/second rerun, and no check proves a block was added.
- Fix direction: add `rg -q '^## Browser Mode config, rerun after T036$'` and `rg -q '^- chromium-only test: pending$'` (and `^- result: pending$` if the block carries it) to the third subshell, keep T025's exact passed-line check for the post-fill state, and correct AC4's "second" to "new" (or "third") Browser Mode block.

### F3
- Severity: medium
- Kind: criterion
- Criterion: Wave 9 / T036 / acceptance 6; T025 / acceptance 3
- Evidence: .project/tasks/T036-fix-wave-1-cycle-1.md:58
- Found: AC6 requires every `  - survivor:` line in the record, "those of this task's browser rerun included", to carry a disposition. The third subshell's equality check (line 77) runs at T036's landing, when the new browser block has no survivor lines (it lands pending), so it proves only the 12 existing Node.js-block survivors. After the orchestrator fills the new block, no Verify checks survivor dispositions: T025's post-fill Verify (T025:57) checks `- result: success`, no `: pending`, and the exact chromium-only line, but not the survivor lines, so a new survivor without a disposition (or a missing survivor line) can close the milestone.
- Fix direction: repeat the survivor equality check in T025's Verify, which runs after the fill, and have T036's Approach require the orchestrator to write each new survivor in the same shape; keep the landing check for the existing lines.

## Summary

The repair's ordering is right: T037's `deps: [T005]` and T036's `deps: [T004, T032, T037]` make T037 land first, T037's Verify preserves every fact T002's Verify checked, and T036's third subshell preserves T031's runs, score and lineage while adding the Chromium-only proof. The remaining gaps are evidential: T037 declares the one file AC3 forbids it to touch and never verifies AC3; T036's third subshell counts `- chromium-only test:` lines without checking the new block or its `pending` state, and its survivor check runs before the new browser block is filled, while T025's post-fill Verify does not check survivor dispositions. The first is high because a package.json edit would pass; the other two are medium because they let an unfilled or undispositioned new block close without a failing Verify.
