# Check record: the replay of `npm run check`

`npm run check` runs `npm run check:targets` and then `nx format:check --all`; package.json's `check` script is
`npm run check:targets && nx format:check --all`, and `check:targets` is
`nx run-many -t typecheck lint test test-browser test-mods overlap public-paths`. Heavy runs go to CI (Lars,
2026-11-30: "Delegate heavy runs to CI"), and no store file reaches a runner, so the check and its replay are shown in
parts: each project job of the check workflow replays the target list under `-c ci`, the format job runs the format
check, and the two targets that read the store run twice in the primary checkout.

`node tools/check-replay.ts <mode>` runs its command twice and fails unless both passes exit 0, the second pass
replays every cached task and runs every uncached task again, and both passes list the same tasks. A target is
uncached when `nx show project <project> --json` does not give it `cache: true`.

## Known locally

- `ci` mode: `npm run check:targets -- -c ci` with the step's arguments; the project jobs of
  `.github/workflows/check.yml` run `node tools/check-replay.ts ci "--projects=$PROJECT" --output-style=static`.
- `store` mode: `npm exec -- nx run-many -t test overlap -p tooling --output-style=static`; without the static style
  Nx prints no task header outside a terminal, and the reader refuses a pass with no task.
- store targets: `node tools/check-replay.ts store` in the primary checkout on Windows 11 on ARM64, 2026-12-19: exit 0;
  both passes exited 0 and ran `tooling:overlap` ("[OK] no run of 8+ words shared with the store") and
  `tooling:test` (396 tests, 395 passed, 0 failed), "Cache: 0/2 hit (0%)" in each; the script printed "check-replay
  store: both passes exited 0; the second replayed none and ran tooling:overlap, tooling:test again."

## Pushed run

- run: pending
- result: pending
