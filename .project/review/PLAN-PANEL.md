# Plan panel

Mode: detected
Families: deepseek
Actionable: 0
Warnings: 5
Conflicts: 0

## Actionable

- none

## Warnings

- medium / criterion — T078 acceptance 2 (`.project/tasks/T078-calculus-shadowed-names-and-facts.md:87-88`), against Approach finding 104 (`.project/tasks/T078-calculus-shadowed-names-and-facts.md:51-53`)
  evidence: `.project/tasks/T078-calculus-shadowed-names-and-facts.md:51-53`; `.project/tasks/T078-calculus-shadowed-names-and-facts.md:62-64`; `.project/tasks/T078-calculus-shadowed-names-and-facts.md:87-88`; `.project/tasks/T078-calculus-shadowed-names-and-facts.md:99`; `packages/calculus/src/index.ts:1110-1122`; `packages/calculus/src/index.ts:1252-1254`
  found: Acceptance 2's first clause — a fact naming an assigned name is not carried into a shadowing block — is already true at the recovery base: the local filter checks `place.assigned` before substitution (`packages/calculus/src/index.ts:1117-1121`), and the loop filter checks its `assigned` set (`packages/calculus/src/index.ts:1252-1254`). The only new obligation is structural: "the local block and the loop take their facts from one function". The Approach's regression test runs obligations through `evaluate` on a grid (`.project/tasks/T078-calculus-shadowed-names-and-facts.md:62-64`), which cannot observe whether the two callers share a helper. Verify only checks that `shadowed-names.test.ts` exists and runs the ordinary Nx suites (`.project/tasks/T078-calculus-shadowed-names-and-facts.md:99`), so a task can leave both copies in place and pass every criterion while finding 104's duplication and future-drift risk remain.
  fix: Make the shared rule observable and enforced: name the single helper in the acceptance criterion, require `shadowed-names.test.ts` to exercise it directly (for example an exported helper under test) and require both call sites to call it, with a Verify check that neither local filter remains.
  source: PLAN-PANEL-deepseek.md

- medium / criterion — T079 acceptance 4 and Verify (`.project/tasks/T079-check-obligation-scopes-and-seam-throws.md:96`; `.project/tasks/T079-check-obligation-scopes-and-seam-throws.md:111`), against Approach finding 96 (`.project/tasks/T079-check-obligation-scopes-and-seam-throws.md:57-58`)
  evidence: `.project/tasks/T079-check-obligation-scopes-and-seam-throws.md:57-58`; `.project/tasks/T079-check-obligation-scopes-and-seam-throws.md:96`; `.project/tasks/T079-check-obligation-scopes-and-seam-throws.md:111`; `packages/check/src/declared.ts:20-49`; `packages/check/src/declared.ts:57-66`; `packages/check/src/loops.ts:15-36`; `packages/check/src/decide.ts:48-49`; `packages/check/src/decide.ts:65-66`
  found: Acceptance 4 requires that `check` derives every per-loop value from one walk, but the only mechanical enforcement is `! rg -q 'loopScopes' packages/check/src` in Verify. Renaming the duplicate `loopScopes` walk leaves the two independent walks and the `loops[loop - 1]` / `scopes[loop - 1]` index coupling intact (`packages/check/src/decide.ts:65`, `packages/check/src/declared.ts:66`) while satisfying both Verify and the named part of acceptance 4. No regression test exercises a mismatch between the two walks. A task can therefore pass while finding 96 is not closed.
  fix: Require a single exported walk result carrying each repetition with its scope and loop values, have both consumers read that same result without `loop - 1` lookups, and make acceptance/Verify check the consumers share the walk (for example no second index lookup or a direct test of the combined result).
  source: PLAN-PANEL-deepseek.md

- medium / criterion — T081 acceptance 1 and Verify (`.project/tasks/T081-tooling-guard-fields-sandbox-paths-and-control-down.md:112-113`; `.project/tasks/T081-tooling-guard-fields-sandbox-paths-and-control-down.md:137`), against Approach finding 92 (`.project/tasks/T081-tooling-guard-fields-sandbox-paths-and-control-down.md:60-64`)
  evidence: `.project/tasks/T081-tooling-guard-fields-sandbox-paths-and-control-down.md:60-64`; `.project/tasks/T081-tooling-guard-fields-sandbox-paths-and-control-down.md:112-113`; `.project/tasks/T081-tooling-guard-fields-sandbox-paths-and-control-down.md:137`; `tools/nx-inputs.test.ts:29-37`; `tools/nx-inputs.test.ts:46-48`
  found: Finding 92 fails because `otherProjectRoots()` runs `git ls-files` inside StrykerJS's sandbox (`tools/nx-inputs.test.ts:29-37`), where the assertion on the non-empty root list fails (`tools/nx-inputs.test.ts:46-48`). T081's Verify only bans the literal string `ls-files` and runs `node --test` in the ordinary checkout (`.project/tasks/T081-tooling-guard-fields-sandbox-paths-and-control-down.md:137`); the only outside-worktree proof is a Log statement in acceptance 1 (`.project/tasks/T081-tooling-guard-fields-sandbox-paths-and-control-down.md:112-113`). A replacement using another git subcommand or any other worktree-dependent lookup still passes Verify here but fails in the StrykerJS sandbox. Likewise the Approach's requirement to avoid the store, `node_modules`, `.nx`, `.stryker-tmp` and other ignored folders (`.project/tasks/T081-tooling-guard-fields-sandbox-paths-and-control-down.md:61-62`) is not in acceptance or Verify.
  fix: Add a test or Verify step that copies/runs `tools/nx-inputs.test.ts` (or `otherProjectRoots`) from outside any git work tree or below an untracked folder, asserting the roots are found without entering the excluded folders; do not rely on a Log claim or a grep for one git argument.
  source: PLAN-PANEL-deepseek.md

- medium / criterion — T081 acceptance 5 and Verify (`.project/tasks/T081-tooling-guard-fields-sandbox-paths-and-control-down.md:126-128`; `.project/tasks/T081-tooling-guard-fields-sandbox-paths-and-control-down.md:137`), against Approach finding 110 (`.project/tasks/T081-tooling-guard-fields-sandbox-paths-and-control-down.md:84-86`)
  evidence: `.project/tasks/T081-tooling-guard-fields-sandbox-paths-and-control-down.md:84-86`; `.project/tasks/T081-tooling-guard-fields-sandbox-paths-and-control-down.md:126-128`; `.project/tasks/T081-tooling-guard-fields-sandbox-paths-and-control-down.md:137`; `project.json:54-55`; `tools/public-paths.ts:70-73`; `tools/public-paths.ts:86-87`; `.project/tasks/T076-tooling-inputs-paths-and-survivors.md:93-95`; `.project/tasks/T076-tooling-inputs-paths-and-survivors.md:108`
  found: T081 widens `tools/public-paths.ts`, and its Approach requires that `node tools/public-paths.ts` still exits 0 on the repository (`.project/tasks/T081-tooling-guard-fields-sandbox-paths-and-control-down.md:84-86`), but acceptance 5 omits that repository check and Verify runs only the unit tests plus `typecheck lint test -p tooling,control-calculus-browser` (`.project/tasks/T081-tooling-guard-fields-sandbox-paths-and-control-down.md:137`), not the `tooling:public-paths` target (`project.json:54-55`) or the script. Because `reportLines` skips drive findings for `*.test.ts` files (`tools/public-paths.ts:70-73`, `tools/public-paths.ts:86-87`), the new unit fixtures cannot catch a tracked non-test file that the widened drive/home patterns now flag. The task can pass while the repository's `public-paths` check fails.
  fix: Add `node tools/public-paths.ts` exiting 0 on the repository to acceptance 5 and add the `public-paths` target (or the direct command) to Verify, as T076 did.
  source: PLAN-PANEL-deepseek.md

- low / criterion — T080 acceptance 5 (`.project/tasks/T080-smt-sort-conflicts-and-literal-names.md:82-83`), against Verify (`.project/tasks/T080-smt-sort-conflicts-and-literal-names.md:89`)
  evidence: `.project/tasks/T080-smt-sort-conflicts-and-literal-names.md:51`; `.project/tasks/T080-smt-sort-conflicts-and-literal-names.md:82-83`; `.project/tasks/T080-smt-sort-conflicts-and-literal-names.md:89`; `packages/smt/README.md:148-152`
  found: Acceptance 5 requires the README's `dispose` section to say that `dispose` waits as long as an unbounded decision requested before it, but Verify only checks that `sort-conflicts.test.ts` exists and runs `smt`'s typecheck, lint and test targets (`.project/tasks/T080-smt-sort-conflicts-and-literal-names.md:89`). Nothing in Verify or the package tests reads that README section; `packages/smt/README.md:151` currently lacks the unbounded-budget statement. A task can satisfy every Verify clause without making the finding 112 documentation change, leaving it open while claiming T080 done. The same pattern affects T078 acceptance 5 and T079 acceptance 9, whose survivor Log entries are not checked by their Verify commands.
  fix: Add explicit Verify checks for the required README wording (and, for the survivor claims, a Log or test-title check), or move the documentation criterion to a task whose Verify reads it.
  source: PLAN-PANEL-deepseek.md

## Conflicts

- none

## By family

# Plan panel — deepseek
- Family: deepseek
- Model: opencode/deepseek-v4.1-flash-free

## Findings

### F1
- Severity: medium
- Kind: criterion
- Criterion: T078 acceptance 2 (`.project/tasks/T078-calculus-shadowed-names-and-facts.md:87-88`), against Approach finding 104 (`.project/tasks/T078-calculus-shadowed-names-and-facts.md:51-53`)
- Evidence: `.project/tasks/T078-calculus-shadowed-names-and-facts.md:51-53`; `.project/tasks/T078-calculus-shadowed-names-and-facts.md:62-64`; `.project/tasks/T078-calculus-shadowed-names-and-facts.md:87-88`; `.project/tasks/T078-calculus-shadowed-names-and-facts.md:99`; `packages/calculus/src/index.ts:1110-1122`; `packages/calculus/src/index.ts:1252-1254`
- Found: Acceptance 2's first clause — a fact naming an assigned name is not carried into a shadowing block — is already true at the recovery base: the local filter checks `place.assigned` before substitution (`packages/calculus/src/index.ts:1117-1121`), and the loop filter checks its `assigned` set (`packages/calculus/src/index.ts:1252-1254`). The only new obligation is structural: "the local block and the loop take their facts from one function". The Approach's regression test runs obligations through `evaluate` on a grid (`.project/tasks/T078-calculus-shadowed-names-and-facts.md:62-64`), which cannot observe whether the two callers share a helper. Verify only checks that `shadowed-names.test.ts` exists and runs the ordinary Nx suites (`.project/tasks/T078-calculus-shadowed-names-and-facts.md:99`), so a task can leave both copies in place and pass every criterion while finding 104's duplication and future-drift risk remain.
- Fix direction: Make the shared rule observable and enforced: name the single helper in the acceptance criterion, require `shadowed-names.test.ts` to exercise it directly (for example an exported helper under test) and require both call sites to call it, with a Verify check that neither local filter remains.

### F2
- Severity: medium
- Kind: criterion
- Criterion: T079 acceptance 4 and Verify (`.project/tasks/T079-check-obligation-scopes-and-seam-throws.md:96`; `.project/tasks/T079-check-obligation-scopes-and-seam-throws.md:111`), against Approach finding 96 (`.project/tasks/T079-check-obligation-scopes-and-seam-throws.md:57-58`)
- Evidence: `.project/tasks/T079-check-obligation-scopes-and-seam-throws.md:57-58`; `.project/tasks/T079-check-obligation-scopes-and-seam-throws.md:96`; `.project/tasks/T079-check-obligation-scopes-and-seam-throws.md:111`; `packages/check/src/declared.ts:20-49`; `packages/check/src/declared.ts:57-66`; `packages/check/src/loops.ts:15-36`; `packages/check/src/decide.ts:48-49`; `packages/check/src/decide.ts:65-66`
- Found: Acceptance 4 requires that `check` derives every per-loop value from one walk, but the only mechanical enforcement is `! rg -q 'loopScopes' packages/check/src` in Verify. Renaming the duplicate `loopScopes` walk leaves the two independent walks and the `loops[loop - 1]` / `scopes[loop - 1]` index coupling intact (`packages/check/src/decide.ts:65`, `packages/check/src/declared.ts:66`) while satisfying both Verify and the named part of acceptance 4. No regression test exercises a mismatch between the two walks. A task can therefore pass while finding 96 is not closed.
- Fix direction: Require a single exported walk result carrying each repetition with its scope and loop values, have both consumers read that same result without `loop - 1` lookups, and make acceptance/Verify check the consumers share the walk (for example no second index lookup or a direct test of the combined result).

### F3
- Severity: medium
- Kind: criterion
- Criterion: T081 acceptance 1 and Verify (`.project/tasks/T081-tooling-guard-fields-sandbox-paths-and-control-down.md:112-113`; `.project/tasks/T081-tooling-guard-fields-sandbox-paths-and-control-down.md:137`), against Approach finding 92 (`.project/tasks/T081-tooling-guard-fields-sandbox-paths-and-control-down.md:60-64`)
- Evidence: `.project/tasks/T081-tooling-guard-fields-sandbox-paths-and-control-down.md:60-64`; `.project/tasks/T081-tooling-guard-fields-sandbox-paths-and-control-down.md:112-113`; `.project/tasks/T081-tooling-guard-fields-sandbox-paths-and-control-down.md:137`; `tools/nx-inputs.test.ts:29-37`; `tools/nx-inputs.test.ts:46-48`
- Found: Finding 92 fails because `otherProjectRoots()` runs `git ls-files` inside StrykerJS's sandbox (`tools/nx-inputs.test.ts:29-37`), where the assertion on the non-empty root list fails (`tools/nx-inputs.test.ts:46-48`). T081's Verify only bans the literal string `ls-files` and runs `node --test` in the ordinary checkout (`.project/tasks/T081-tooling-guard-fields-sandbox-paths-and-control-down.md:137`); the only outside-worktree proof is a Log statement in acceptance 1 (`.project/tasks/T081-tooling-guard-fields-sandbox-paths-and-control-down.md:112-113`). A replacement using another git subcommand or any other worktree-dependent lookup still passes Verify here but fails in the StrykerJS sandbox. Likewise the Approach's requirement to avoid the store, `node_modules`, `.nx`, `.stryker-tmp` and other ignored folders (`.project/tasks/T081-tooling-guard-fields-sandbox-paths-and-control-down.md:61-62`) is not in acceptance or Verify.
- Fix direction: Add a test or Verify step that copies/runs `tools/nx-inputs.test.ts` (or `otherProjectRoots`) from outside any git work tree or below an untracked folder, asserting the roots are found without entering the excluded folders; do not rely on a Log claim or a grep for one git argument.

### F4
- Severity: medium
- Kind: criterion
- Criterion: T081 acceptance 5 and Verify (`.project/tasks/T081-tooling-guard-fields-sandbox-paths-and-control-down.md:126-128`; `.project/tasks/T081-tooling-guard-fields-sandbox-paths-and-control-down.md:137`), against Approach finding 110 (`.project/tasks/T081-tooling-guard-fields-sandbox-paths-and-control-down.md:84-86`)
- Evidence: `.project/tasks/T081-tooling-guard-fields-sandbox-paths-and-control-down.md:84-86`; `.project/tasks/T081-tooling-guard-fields-sandbox-paths-and-control-down.md:126-128`; `.project/tasks/T081-tooling-guard-fields-sandbox-paths-and-control-down.md:137`; `project.json:54-55`; `tools/public-paths.ts:70-73`; `tools/public-paths.ts:86-87`; `.project/tasks/T076-tooling-inputs-paths-and-survivors.md:93-95`; `.project/tasks/T076-tooling-inputs-paths-and-survivors.md:108`
- Found: T081 widens `tools/public-paths.ts`, and its Approach requires that `node tools/public-paths.ts` still exits 0 on the repository (`.project/tasks/T081-tooling-guard-fields-sandbox-paths-and-control-down.md:84-86`), but acceptance 5 omits that repository check and Verify runs only the unit tests plus `typecheck lint test -p tooling,control-calculus-browser` (`.project/tasks/T081-tooling-guard-fields-sandbox-paths-and-control-down.md:137`), not the `tooling:public-paths` target (`project.json:54-55`) or the script. Because `reportLines` skips drive findings for `*.test.ts` files (`tools/public-paths.ts:70-73`, `tools/public-paths.ts:86-87`), the new unit fixtures cannot catch a tracked non-test file that the widened drive/home patterns now flag. The task can pass while the repository's `public-paths` check fails.
- Fix direction: Add `node tools/public-paths.ts` exiting 0 on the repository to acceptance 5 and add the `public-paths` target (or the direct command) to Verify, as T076 did.

### F5
- Severity: low
- Kind: criterion
- Criterion: T080 acceptance 5 (`.project/tasks/T080-smt-sort-conflicts-and-literal-names.md:82-83`), against Verify (`.project/tasks/T080-smt-sort-conflicts-and-literal-names.md:89`)
- Evidence: `.project/tasks/T080-smt-sort-conflicts-and-literal-names.md:51`; `.project/tasks/T080-smt-sort-conflicts-and-literal-names.md:82-83`; `.project/tasks/T080-smt-sort-conflicts-and-literal-names.md:89`; `packages/smt/README.md:148-152`
- Found: Acceptance 5 requires the README's `dispose` section to say that `dispose` waits as long as an unbounded decision requested before it, but Verify only checks that `sort-conflicts.test.ts` exists and runs `smt`'s typecheck, lint and test targets (`.project/tasks/T080-smt-sort-conflicts-and-literal-names.md:89`). Nothing in Verify or the package tests reads that README section; `packages/smt/README.md:151` currently lacks the unbounded-budget statement. A task can satisfy every Verify clause without making the finding 112 documentation change, leaving it open while claiming T080 done. The same pattern affects T078 acceptance 5 and T079 acceptance 9, whose survivor Log entries are not checked by their Verify commands.
- Fix direction: Add explicit Verify checks for the required README wording (and, for the survivor claims, a Log or test-title check), or move the documentation criterion to a task whose Verify reads it.

## Summary

No blocker-level defect was found in the sixth-repair plan: T078–T081 map findings 92–114 to tasks with mostly matching file sets, Wave 20 dependencies cover the shared files (`T073 → T078`, `T078/T080 → T079`, `T075/T076/T077 → T081`), and each Verify fails at the current recovery base rather than passing with the whole task skipped.

The panel records five criterion-level gaps. F1 and F2 leave finding 104's single facts rule and finding 96's single walk as unobservable structural claims that can be satisfied while the duplicate implementations remain, reopening the wrong-proof drift they were meant to prevent. F3 leaves finding 92's non-git/outside-worktree condition unverified, so a worktree-dependent replacement can pass Verify and fail again in StrykerJS's sandbox. F4 omits the repository `public-paths` check that the widened patterns require. F5 leaves the README documentation criterion unverified, so T080 can land with finding 112 still open.
