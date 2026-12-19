# Mutation record: tooling

StrykerJS runs of `tooling` through the on-demand `.github/workflows/mutate.yml`, from the root `stryker.config.json`.

## tools/mod-types-hash.ts after T034

This block proves the setup: with `"disableTypeChecks": false`, StrykerJS no longer puts `// @ts-nocheck` atop the
TypeScript files in its sandbox, so the initial test run can pass. It is not a checkpoint run; its survivors are listed
here and their dispositions come in T024's last-checkpoint block, which mutates the same file again.

- date: 2026-12-01
- dispatch: `gh workflow run mutate.yml --repo nuenenjs/nuenen --ref gsd-path/M001 -f
  ref=d4598d9266b79efff4536e74a4c69ca9bd4ddaf3 -f files=tools/mod-types-hash.ts -f configuration=node`
- config: `stryker.config.json`, Nx configuration: none (`tooling:mutate`)
- versions: StrykerJS 10.1.1, `@layzee/stryker-node-test-runner` 0.0.0 from lz-node-test at a78a56c (vendored)
- run: https://github.com/nuenenjs/nuenen/actions/runs/46550355145
- commit: d4598d9266b79efff4536e74a4c69ca9bd4ddaf3
- result: success
- longest job: 0.6 minutes (`Mutate tooling tools/mod-types-hash.ts`, 34 s, 01:04:43Z to 01:05:17Z)
- shards: one, `tools/mod-types-hash.ts`
- score: 82.18 (101 mutants)
- killed, survived, timed out, no coverage: 83, 12, 0, 6 (errors: 0)
- initial test run: passed (the log reads "Initial test run succeeded. Ran 339 tests in 1 second")
- survivors: 12, listed by mutator and position in `tools/mod-types-hash.ts`; dispositions deferred to T024's
  last-checkpoint block
  - survivor: ConditionalExpression at 25:9
  - survivor: ConditionalExpression at 38:7
  - survivor: Regex at 44:10 (four mutants)
  - survivor: MethodExpression at 66:25
  - survivor: ConditionalExpression at 103:3 (two mutants) and LogicalOperator at 103:3
  - survivor: ConditionalExpression at 104:3
  - survivor: ConditionalExpression at 110:14
- no coverage: 6, being ArrayDeclaration at 29:12, BlockStatement at 38:26, StringLiteral at 45:18, BlockStatement
  at 115:10 and 116:41, and CallExpression at 117:7

## Last checkpoint after T024

The last-checkpoint run of `tooling`, dispatched once T024 lands, after T023's `tools/check-replay.ts`. It mutates every
file `stryker.config.json` selects, one job each, and gives every survivor a disposition: killed by a test in a named
fix task, equivalent with the reason, or a runner defect with its upstream issue number. It covers the survivors of
the `tools/mod-types-hash.ts` block above.

- date: 2026-12-19
- dispatch: `gh workflow run mutate.yml --repo nuenenjs/nuenen --ref gsd-path/M001 -f
  ref=3b999ab568f663a603b8b8dff23d51165c094da9 -f files="<the shard list below>" -f configuration=node`, read back from
  the inputs the run's log prints (`ref`, `FILES`, `CONFIGURATION`); the workflow file ran from df81237 on
  `gsd-path/M001`
- config: `stryker.config.json`, Nx configuration: none (`tooling:mutate`)
- versions: StrykerJS 10.1.1, `@layzee/stryker-node-test-runner` 0.0.0 from lz-node-test at a78a56c (vendored)
- run: https://github.com/nuenenjs/nuenen/actions/runs/50474474576
- commit: 3b999ab568f663a603b8b8dff23d51165c094da9
- result: success
- longest job: 1.8 minutes (`Mutate tooling tools/source-overlap.ts`, 105 s, 10:09:28Z to 10:11:13Z)
- shards: 20, the files `stryker.config.json` selects at T024's base: `.claude/hooks/hook-input.ts`,
  `.claude/hooks/oracle-guard.ts`, `.claude/hooks/oracle-hand-back.ts`, `.claude/mods/oracle-guard/hooks/decide.ts`,
  `.claude/mods/oracle-guard/hooks/paths.ts`, `.claude/mods/oracle-scrub/hooks/scrub.ts`,
  `.commandcode/mods/oracle/decide.ts`, `.commandcode/mods/oracle/scrub.ts`, `tools/check-replay.ts`,
  `tools/cmdc-panel-child.ts`, `tools/local-paths.ts`, `tools/mod-types-hash.ts`, `tools/mutate-shards.ts`,
  `tools/nx-native-cache.ts`, `tools/opencode-panel-child.ts`, `tools/panel-file.ts`, `tools/public-paths.ts`,
  `tools/source-overlap.ts`, `tools/store-check.ts`, `tools/temp-dir.ts`
- score: 81.00 (covered: 88.88; 2997 mutants, and 17 more ignored by `Stryker disable` comments)
- killed, survived, timed out, no coverage: 2403, 303, 18, 265 (runtime errors: 8), summed over the 20 shards' report
  artifacts
- initial test run: passed; in the four shards below the log reads "Initial test run succeeded. Ran 398 tests"
- survivors: 303 survived and 265 with no coverage, read from the 20 shards' report artifacts
  (`mutation-node-tooling-<file>`). Below are the 336 of `tools/check-replay.ts` (28 survived, 112 no coverage),
  `tools/mutate-shards.ts` (43, 76), `tools/nx-native-cache.ts` (7, 37) and `tools/local-paths.ts` (27, 6), by their
  position in that run's sources, one line per mutant or per group at one position; T062 adds the other sixteen files'
  lines. Where several lines share a position, each names its replacements. Three functions changed shape for these
  tests, with no change in behaviour: `npm` in `check-replay.ts` takes the platform, so the Windows branch runs on any
  host; `locateEntry` in `nx-native-cache.ts` takes the binding package, so the entry-name test runs on Linux with
  Linux's package; and `nxVersion` takes the manifest path, so a test hands it invalid manifests. The tests that kill
  them, by file under `tools/`:
  - [C1] `check-replay.test.ts`, "a task header is read in each form Nx and the runner print it"
  - [C2] `check-replay.test.ts`, "a line that only mentions nx run inside other text is no task header"
  - [C3] `check-replay.test.ts`, "a pass with no task beside a pass with tasks reports those tasks, not a pass without
    tasks"
  - [C4] `check-replay.test.ts`, "run as a command in ci mode, it runs the check targets twice and names what the
    second pass replayed and ran"
  - [C5] `check-replay.test.ts`, "run as a command in store mode, it runs test and overlap twice and names none
    replayed"
  - [C6] `check-replay.test.ts`, "run as a command, failed passes give one problem line each on stderr and exit 1"
  - [C7] `check-replay.test.ts`, "on Windows, npm starts through a shell, so an argument splits at its space"
  - [C8] `check-replay.test.ts`, "off Windows, each argument reaches npm whole" (skipped on Windows)
  - [C9] `check-replay.test.ts`, "run as a command, a project from Nx without a targets object stops it"
  - [C10] `check-replay.test.ts`, "run as a command without a known mode, it prints the usage and exits 1"
  - [M1] `mutate-shards.test.ts`, "projects already in name order stay in that order"
  - [M2] `mutate-shards.test.ts`, "a named file two projects select is refused with both projects joined by and"
  - [M3] `mutate-shards.test.ts`, "a result with no shard is refused with its reason"
  - [M4] `mutate-shards.test.ts`, "a line range with numbers of more than one digit is refused"
  - [M5] `mutate-shards.test.ts`, "a pattern with a colon and a dash that is no line range at its end is kept"
  - [M6] `mutate-shards.test.ts`, "a project without a config is refused as having no config"
  - [M7] `mutate-shards.test.ts`, "a project whose config is a JSON number is refused as invalid"
  - [M8] `mutate-shards.test.ts`, "run as a command outside a workspace, it exits 1 with a reason on stderr and nothing
    on stdout" (its stderr assertion sharpened to the whole git error line)
  - [M9] `mutate-shards.test.ts`, "run as a command in a workspace, it prints the shards of every project as JSON"
  - [M10] `mutate-shards.test.ts`, "run as a command with files, it prints only the shards of those files"
  - [M11] `mutate-shards.test.ts`, "run as a command, a refusal goes to stderr with exit 1"
  - [M12] `mutate-shards.test.ts`, "run as a command, a config it cannot read for another reason than its absence stops
    it"
  - [M13] `mutate-shards.test.ts`, "run as a command, a project list from Nx that holds a non-name stops it"
  - [M14] `mutate-shards.test.ts`, "run as a command, a project from Nx without a string root stops it"
  - [M15] `mutate-shards.test.ts`, "run as a command, a pattern that selects everything selects no empty file name"
  - [N1] `nx-native-cache.test.ts`, "the located entry is the file Nx writes in its native file cache" (now on Linux
    too)
  - [N2] `nx-native-cache.test.ts`, "nothing is located while the configured cache folder does not exist"
  - [N3] `nx-native-cache.test.ts`, "off Windows, locating by default fails on the missing Windows binding package"
    (skipped on Windows)
  - [N4] `nx-native-cache.test.ts`, "the Nx version is the manifest's version"
  - [N5] `nx-native-cache.test.ts`, "a manifest without a string version is refused"
  - [N6] `nx-native-cache.test.ts`, "on Windows the postinstall does nothing and warns nothing when no entry is
    located"
  - [N7] `nx-native-cache.test.ts`, "the warning collapses each run of white space in the error to one space"
  - [N8] `nx-native-cache.test.ts`, "run as a command on Windows, it writes its warning to stderr as one line and exits
    0"
  - [N9] `nx-native-cache.test.ts`, "imported as a module on Windows, it does not run its postinstall"
  - [L1] `local-paths.test.ts`, "the CLI names every argument and the usage when the arguments are not --clean alone"
  - [L2] `local-paths.test.ts`, "outside a repository the CLI warns with the git command and its trimmed error on one
    line"
  - [L3] `local-paths.test.ts`, "a placement receipt that is not JSON gives one warning line with its runs of white
    space collapsed"
  - [L4] `local-paths.test.ts`, "a placement receipt that names no string root is refused, naming the receipt"
  - [L5] `local-paths.test.ts`, "the CLI with no placement receipts localizes no workspace root, whatever the text"
  - [L6] `local-paths.test.ts`, "the CLI reads only the .json files among the placement receipts"
  - [L7] `local-paths.test.ts`, "run as a command with an unknown argument, it exits 2 with the warning line on stderr"
  - survivor: tools/check-replay.ts Regex at 12:3 (6 mutants): killed by T059 [C1] and [C2]: each mutant fails to read one header form of [C1], or, without `^`, reads the echoed line of [C2] as a task
  - survivor: tools/check-replay.ts StringLiteral at 20:23: equivalent: the capture group takes part in every match, so the default never applies
  - survivor: tools/check-replay.ts LogicalOperator at 43:5: killed by T059 [C3]
  - survivor: tools/check-replay.ts ConditionalExpression at 43:5: killed by T059 [C3]
  - survivor: tools/check-replay.ts ConditionalExpression at 43:30: killed by T059 [C3]
  - survivor: tools/check-replay.ts ObjectLiteral at 65:60: killed by T059 [C4], [C5]
  - survivor: tools/check-replay.ts ArrayDeclaration at 66:7: killed by T059 [C4]
  - survivor: tools/check-replay.ts StringLiteral at 66:8: killed by T059 [C4]
  - survivor: tools/check-replay.ts StringLiteral at 66:15: killed by T059 [C4]
  - survivor: tools/check-replay.ts StringLiteral at 66:32: killed by T059 [C4]
  - survivor: tools/check-replay.ts StringLiteral at 66:38: killed by T059 [C4]
  - survivor: tools/check-replay.ts StringLiteral at 66:44: killed by T059 [C4]
  - survivor: tools/check-replay.ts ArrayDeclaration at 68:10: killed by T059 [C5]
  - survivor: tools/check-replay.ts StringLiteral at 69:5: killed by T059 [C5]
  - survivor: tools/check-replay.ts StringLiteral at 70:5: killed by T059 [C5]
  - survivor: tools/check-replay.ts StringLiteral at 71:5: killed by T059 [C5]
  - survivor: tools/check-replay.ts StringLiteral at 72:5: killed by T059 [C5]
  - survivor: tools/check-replay.ts StringLiteral at 73:5: killed by T059 [C5]
  - survivor: tools/check-replay.ts StringLiteral at 74:5: killed by T059 [C5]
  - survivor: tools/check-replay.ts StringLiteral at 75:5: killed by T059 [C5]
  - survivor: tools/check-replay.ts StringLiteral at 76:5: killed by T059 [C5]
  - survivor: tools/check-replay.ts StringLiteral at 77:5: killed by T059 [C5]
  - survivor: tools/check-replay.ts StringLiteral at 78:5: killed by T059 [C5]
  - survivor: tools/check-replay.ts BlockStatement at 82:45: killed by T059 [C4], [C7]
  - survivor: tools/check-replay.ts ConditionalExpression at 91:5: killed by T059 [C8] (mutant `true`)
  - survivor: tools/check-replay.ts ConditionalExpression at 91:5: killed by T059 [C7] (mutant `false`)
  - survivor: tools/check-replay.ts EqualityOperator at 91:5: killed by T059 [C7], [C8]
  - survivor: tools/check-replay.ts StringLiteral at 91:26: killed by T059 [C7]
  - survivor: tools/check-replay.ts ArrayDeclaration at 92:19: killed by T059 [C7]
  - survivor: tools/check-replay.ts StringLiteral at 92:20: killed by T059 [C7]
  - survivor: tools/check-replay.ts StringLiteral at 92:41: killed by T059 [C7]
  - survivor: tools/check-replay.ts ObjectLiteral at 92:47: killed by T059 [C7]
  - survivor: tools/check-replay.ts BooleanLiteral at 92:68: killed by T059 [C7]
  - survivor: tools/check-replay.ts StringLiteral at 93:19: killed by T059 [C8], [C4] on the runner
  - survivor: tools/check-replay.ts CallExpression at 95:3: killed by T059 [C4]
  - survivor: tools/check-replay.ts CallExpression at 96:3: killed by T059 [C4]
  - survivor: tools/check-replay.ts ObjectLiteral at 98:10: killed by T059 [C4], [C7]
  - survivor: tools/check-replay.ts StringLiteral at 98:42: killed by T059 [C4], [C7]
  - survivor: tools/check-replay.ts BlockStatement at 101:61: killed by T059 [C4]
  - survivor: tools/check-replay.ts ArrayDeclaration at 103:5: killed by T059 [C4]
  - survivor: tools/check-replay.ts ArrowFunction at 103:37: killed by T059 [C4]
  - survivor: tools/check-replay.ts LogicalOperator at 103:47: killed by T059 [C4]
  - survivor: tools/check-replay.ts StringLiteral at 103:58: killed by T059 [C4]
  - survivor: tools/check-replay.ts StringLiteral at 103:69: equivalent: split always returns a first element, so the fallback never applies
  - survivor: tools/check-replay.ts ArrayDeclaration at 106:10: killed by T059 [C4]
  - survivor: tools/check-replay.ts BlockStatement at 106:45: killed by T059 [C4]
  - survivor: tools/check-replay.ts ArrayDeclaration at 110:9: killed by T059 [C4]
  - survivor: tools/check-replay.ts StringLiteral at 111:11: killed by T059 [C4]
  - survivor: tools/check-replay.ts StringLiteral at 112:11: killed by T059 [C4]
  - survivor: tools/check-replay.ts StringLiteral at 113:11: killed by T059 [C4]
  - survivor: tools/check-replay.ts StringLiteral at 115:11: killed by T059 [C4]
  - survivor: tools/check-replay.ts ObjectLiteral at 117:9: equivalent: without the options the output is a Buffer, which JSON.parse reads as the same text, and it stays far below the default buffer
  - survivor: tools/check-replay.ts StringLiteral at 117:21: equivalent: an empty encoding returns a Buffer, which JSON.parse reads as the same text
  - survivor: tools/check-replay.ts ArithmeticOperator at 117:40: killed by T059 [C4]: a 64-byte buffer is too small for the targets it prints (mutant `64 * 1024 / 1024`)
  - survivor: tools/check-replay.ts ArithmeticOperator at 117:40: killed by T059 [C4] (mutant `64 / 1024`)
  - survivor: tools/check-replay.ts ConditionalExpression at 122:7 (6 mutants): killed by T059 [C9], [C4]
  - survivor: tools/check-replay.ts LogicalOperator at 122:7 (4 mutants): killed by T059 [C9], [C4]
  - survivor: tools/check-replay.ts EqualityOperator at 122:7: killed by T059 [C9], [C4]
  - survivor: tools/check-replay.ts StringLiteral at 122:24: killed by T059 [C9], [C4]
  - survivor: tools/check-replay.ts ConditionalExpression at 123:7: killed by T059 [C9], [C4]
  - survivor: tools/check-replay.ts EqualityOperator at 123:7: killed by T059 [C9], [C4]
  - survivor: tools/check-replay.ts BooleanLiteral at 124:7: killed by T059 [C9], [C4]
  - survivor: tools/check-replay.ts StringLiteral at 124:9: killed by T059 [C9], [C4]
  - survivor: tools/check-replay.ts ConditionalExpression at 125:7: killed by T059 [C9], [C4]
  - survivor: tools/check-replay.ts EqualityOperator at 125:7: killed by T059 [C9], [C4]
  - survivor: tools/check-replay.ts StringLiteral at 125:32: killed by T059 [C9], [C4]
  - survivor: tools/check-replay.ts ConditionalExpression at 126:7: killed by T059 [C9], [C4]
  - survivor: tools/check-replay.ts EqualityOperator at 126:7: killed by T059 [C9], [C4]
  - survivor: tools/check-replay.ts BlockStatement at 127:7: killed by T059 [C9], [C4]
  - survivor: tools/check-replay.ts StringLiteral at 128:23: killed by T059 [C9], [C4]
  - survivor: tools/check-replay.ts MethodExpression at 131:12: killed by T059 [C4]
  - survivor: tools/check-replay.ts ArrowFunction at 133:9: killed by T059 [C4]
  - survivor: tools/check-replay.ts ConditionalExpression at 134:11 (5 mutants): killed by T059 [C4]
  - survivor: tools/check-replay.ts LogicalOperator at 134:11 (3 mutants): killed by T059 [C4]
  - survivor: tools/check-replay.ts EqualityOperator at 134:11: killed by T059 [C4]
  - survivor: tools/check-replay.ts StringLiteral at 134:29: killed by T059 [C4]
  - survivor: tools/check-replay.ts ConditionalExpression at 135:11: killed by T059 [C4]
  - survivor: tools/check-replay.ts EqualityOperator at 135:11: killed by T059 [C4]
  - survivor: tools/check-replay.ts BooleanLiteral at 136:11: killed by T059 [C4]
  - survivor: tools/check-replay.ts StringLiteral at 136:13: killed by T059 [C4]
  - survivor: tools/check-replay.ts ConditionalExpression at 137:11: killed by T059 [C4]
  - survivor: tools/check-replay.ts EqualityOperator at 137:11: killed by T059 [C4]
  - survivor: tools/check-replay.ts BooleanLiteral at 137:28: killed by T059 [C4]
  - survivor: tools/check-replay.ts ArrowFunction at 139:12: killed by T059 [C4]
  - survivor: tools/check-replay.ts StringLiteral at 139:24: killed by T059 [C4]
  - survivor: tools/check-replay.ts ConditionalExpression at 143:5: killed by T059 [C4]
  - survivor: tools/check-replay.ts BlockStatement at 143:23: killed by T059 [C4]
  - survivor: tools/check-replay.ts StringLiteral at 144:17: equivalent: neither the empty mode nor the replacement text names a mode, so both print the usage
  - survivor: tools/check-replay.ts MethodExpression at 144:32: killed by T059 [C4]
  - survivor: tools/check-replay.ts ConditionalExpression at 147:7 (2 mutants): killed by T059 [C4], [C10]
  - survivor: tools/check-replay.ts EqualityOperator at 147:7: killed by T059 [C4], [C10]
  - survivor: tools/check-replay.ts BlockStatement at 147:30: killed by T059 [C4], [C10]
  - survivor: tools/check-replay.ts StringLiteral at 149:7: killed by T059 [C4], [C10]
  - survivor: tools/check-replay.ts BlockStatement at 152:10: killed by T059 [C4]
  - survivor: tools/check-replay.ts ArrayDeclaration at 153:23: killed by T059 [C4]
  - survivor: tools/check-replay.ts ArrayDeclaration at 154:24: killed by T059 [C4]
  - survivor: tools/check-replay.ts ConditionalExpression at 161:9 (2 mutants): killed by T059 [C4], [C5], [C6]
  - survivor: tools/check-replay.ts EqualityOperator at 161:9: killed by T059 [C4], [C5], [C6]
  - survivor: tools/check-replay.ts BlockStatement at 161:32: killed by T059 [C4], [C5], [C6]
  - survivor: tools/check-replay.ts ArrayDeclaration at 162:21: killed by T059 [C4], [C5], [C6]
  - survivor: tools/check-replay.ts ArrowFunction at 163:20: killed by T059 [C4], [C5], [C6]
  - survivor: tools/check-replay.ts ConditionalExpression at 164:9 (2 mutants): killed by T059 [C4], [C5], [C6]
  - survivor: tools/check-replay.ts LogicalOperator at 164:9: killed by T059 [C4], [C5], [C6]
  - survivor: tools/check-replay.ts MethodExpression at 164:9: killed by T059 [C4], [C5], [C6]
  - survivor: tools/check-replay.ts ArrowFunction at 165:19: killed by T059 [C4], [C5], [C6]
  - survivor: tools/check-replay.ts ConditionalExpression at 165:32 (2 mutants): killed by T059 [C4], [C5], [C6]
  - survivor: tools/check-replay.ts EqualityOperator at 165:32: killed by T059 [C4], [C5], [C6]
  - survivor: tools/check-replay.ts ArrowFunction at 166:16: killed by T059 [C4], [C5], [C6]
  - survivor: tools/check-replay.ts StringLiteral at 167:17: killed by T059 [C4], [C5], [C6]
  - survivor: tools/check-replay.ts StringLiteral at 167:26: killed by T059 [C4], [C5], [C6]
  - survivor: tools/check-replay.ts StringLiteral at 170:9: killed by T059 [C4], [C5], [C6]
  - survivor: tools/check-replay.ts BooleanLiteral at 170:81: killed by T059 [C4], [C5], [C6]
  - survivor: tools/check-replay.ts BooleanLiteral at 170:103: killed by T059 [C4], [C5], [C6]
  - survivor: tools/check-replay.ts BlockStatement at 172:12: killed by T059 [C6]
  - survivor: tools/check-replay.ts ArrowFunction at 175:16: killed by T059 [C6]
  - survivor: tools/check-replay.ts StringLiteral at 175:29: killed by T059 [C6]
  - survivor: tools/check-replay.ts StringLiteral at 176:17: killed by T059 [C6]
  - survivor: tools/mutate-shards.ts ConditionalExpression at 40:26: killed by T059 [M1]
  - survivor: tools/mutate-shards.ts EqualityOperator at 40:26: equivalent: two projects never share a name, so the comparator never sees equal names
  - survivor: tools/mutate-shards.ts MethodExpression at 48:18: equivalent: a string in the list returned a refusal above, so the filter keeps every element
  - survivor: tools/mutate-shards.ts ConditionalExpression at 49:26: equivalent: as 48:18
  - survivor: tools/mutate-shards.ts StringLiteral at 49:45: equivalent: as 48:18
  - survivor: tools/mutate-shards.ts StringLiteral at 71:65: killed by T059 [M2]
  - survivor: tools/mutate-shards.ts ObjectLiteral at 76:12: killed by T059 [M3]
  - survivor: tools/mutate-shards.ts StringLiteral at 76:33: killed by T059 [M3]
  - survivor: tools/mutate-shards.ts Regex at 82:19 (2 mutants): killed by T059 [M4] (mutants `/:\d(?::\d+)?-\d+(?::\d+)?$/`, `/:\d+(?::\d+)?-\d+(?::\d)?$/`)
  - survivor: tools/mutate-shards.ts Regex at 82:19 (2 mutants): killed by T059 [M5] (mutants `/:\d+(?::\d+)?-\d+(?::\d+)?/`, `/:\d+(?::\D+)?-\d+(?::\d+)?$/`)
  - survivor: tools/mutate-shards.ts Regex at 82:19: equivalent: where the middle number has more digits, the match can start at its own colon instead, so the same patterns match (mutant `/:\d+(?::\d)?-\d+(?::\d+)?$/`)
  - survivor: tools/mutate-shards.ts ConditionalExpression at 95:7: killed by T059 [M6]
  - survivor: tools/mutate-shards.ts BlockStatement at 95:27: killed by T059 [M6]
  - survivor: tools/mutate-shards.ts BlockStatement at 119:11: equivalent: with the catch block empty, config stays undefined and the type check below returns undefined as before
  - survivor: tools/mutate-shards.ts ConditionalExpression at 124:5: killed by T059 [M7]
  - survivor: tools/mutate-shards.ts BlockStatement at 162:64: killed by T059 [M9]
  - survivor: tools/mutate-shards.ts ObjectLiteral at 163:42: killed by T059 [M9]
  - survivor: tools/mutate-shards.ts StringLiteral at 164:15: killed by T059 [M9]
  - survivor: tools/mutate-shards.ts ArrayDeclaration at 165:12: equivalent: without it every stream is a pipe, and git and Nx read nothing from stdin
  - survivor: tools/mutate-shards.ts StringLiteral at 165:13: equivalent: Node.js treats an empty stdio entry as a pipe (measured), and git and Nx read nothing from stdin
  - survivor: tools/mutate-shards.ts StringLiteral at 165:23: equivalent: Node.js treats an empty stdio entry as a pipe (measured), as the original asks
  - survivor: tools/mutate-shards.ts StringLiteral at 165:31: equivalent: as 165:23
  - survivor: tools/mutate-shards.ts ArithmeticOperator at 166:16: killed by T059 [M9]: a 64-byte buffer is too small for the tracked file list (mutant `64 * 1024 / 1024`)
  - survivor: tools/mutate-shards.ts ArithmeticOperator at 166:16: killed by T059 [M9] (mutant `64 / 1024`)
  - survivor: tools/mutate-shards.ts ConditionalExpression at 169:7: killed by T059 [M9] (mutant `true`)
  - survivor: tools/mutate-shards.ts ConditionalExpression at 169:7: killed by T059 [M8] (mutant `false`)
  - survivor: tools/mutate-shards.ts EqualityOperator at 169:7: killed by T059 [M8], [M9]
  - survivor: tools/mutate-shards.ts BlockStatement at 169:27: killed by T059 [M8]
  - survivor: tools/mutate-shards.ts StringLiteral at 171:20: killed by T059 [M8]
  - survivor: tools/mutate-shards.ts LogicalOperator at 171:36: killed by T059 [M8]
  - survivor: tools/mutate-shards.ts OptionalChaining at 171:36: killed by T059 [M8]
  - survivor: tools/mutate-shards.ts MethodExpression at 171:60: killed by T059 [M8]
  - survivor: tools/mutate-shards.ts BlockStatement at 178:47: killed by T059 [M9]
  - survivor: tools/mutate-shards.ts ArrayDeclaration at 180:27: killed by T059 [M9]
  - survivor: tools/mutate-shards.ts StringLiteral at 180:28: killed by T059 [M9]
  - survivor: tools/mutate-shards.ts ObjectLiteral at 184:31: killed by T059 [M8], [M9]
  - survivor: tools/mutate-shards.ts BlockStatement at 185:19: killed by T059 [M9]
  - survivor: tools/mutate-shards.ts ArrayDeclaration at 186:24: killed by T059 [M9]
  - survivor: tools/mutate-shards.ts StringLiteral at 187:7: killed by T059 [M9]
  - survivor: tools/mutate-shards.ts StringLiteral at 188:7: killed by T059 [M9]
  - survivor: tools/mutate-shards.ts StringLiteral at 189:7: killed by T059 [M9]
  - survivor: tools/mutate-shards.ts StringLiteral at 190:7: killed by T059 [M9]
  - survivor: tools/mutate-shards.ts StringLiteral at 191:7: killed by T059 [M9]
  - survivor: tools/mutate-shards.ts ArrayDeclaration at 193:75: equivalent: the fallback applies only when Nx printed no array, which throws below whatever the values are
  - survivor: tools/mutate-shards.ts MethodExpression at 194:19: killed by T059 [M9], [M13]
  - survivor: tools/mutate-shards.ts ArrowFunction at 194:33: killed by T059 [M9], [M13]
  - survivor: tools/mutate-shards.ts ConditionalExpression at 194:43 (2 mutants): killed by T059 [M9], [M13]
  - survivor: tools/mutate-shards.ts EqualityOperator at 194:43: killed by T059 [M9], [M13]
  - survivor: tools/mutate-shards.ts StringLiteral at 194:59: killed by T059 [M9], [M13]
  - survivor: tools/mutate-shards.ts ConditionalExpression at 196:9 (2 mutants): killed by T059 [M9], [M13]
  - survivor: tools/mutate-shards.ts LogicalOperator at 196:9: killed by T059 [M9], [M13]
  - survivor: tools/mutate-shards.ts BooleanLiteral at 196:9: killed by T059 [M9], [M13]
  - survivor: tools/mutate-shards.ts ConditionalExpression at 196:36: killed by T059 [M9], [M13]
  - survivor: tools/mutate-shards.ts EqualityOperator at 196:36: killed by T059 [M9], [M13]
  - survivor: tools/mutate-shards.ts BlockStatement at 196:68: killed by T059 [M9], [M13]
  - survivor: tools/mutate-shards.ts StringLiteral at 197:23: killed by T059 [M9], [M13]
  - survivor: tools/mutate-shards.ts BlockStatement at 200:32: killed by T059 [M9], [M14]
  - survivor: tools/mutate-shards.ts ArrayDeclaration at 201:26: killed by T059 [M9], [M14]
  - survivor: tools/mutate-shards.ts StringLiteral at 201:27: killed by T059 [M9], [M14]
  - survivor: tools/mutate-shards.ts StringLiteral at 201:35: killed by T059 [M9], [M14]
  - survivor: tools/mutate-shards.ts StringLiteral at 201:52: killed by T059 [M9], [M14]
  - survivor: tools/mutate-shards.ts ConditionalExpression at 204:9 (5 mutants): killed by T059 [M9], [M14]
  - survivor: tools/mutate-shards.ts LogicalOperator at 204:9 (3 mutants): killed by T059 [M9], [M14]
  - survivor: tools/mutate-shards.ts EqualityOperator at 204:9: killed by T059 [M9], [M14]
  - survivor: tools/mutate-shards.ts StringLiteral at 204:28: killed by T059 [M9], [M14]
  - survivor: tools/mutate-shards.ts ConditionalExpression at 205:9: killed by T059 [M9], [M14]
  - survivor: tools/mutate-shards.ts EqualityOperator at 205:9: killed by T059 [M9], [M14]
  - survivor: tools/mutate-shards.ts BooleanLiteral at 206:9: killed by T059 [M9], [M14]
  - survivor: tools/mutate-shards.ts StringLiteral at 206:11: killed by T059 [M9], [M14]
  - survivor: tools/mutate-shards.ts ConditionalExpression at 207:9: killed by T059 [M9], [M14]
  - survivor: tools/mutate-shards.ts EqualityOperator at 207:9: killed by T059 [M9], [M14]
  - survivor: tools/mutate-shards.ts StringLiteral at 207:33: killed by T059 [M9], [M14]
  - survivor: tools/mutate-shards.ts BlockStatement at 208:9: killed by T059 [M9], [M14]
  - survivor: tools/mutate-shards.ts StringLiteral at 209:25: killed by T059 [M9], [M14]
  - survivor: tools/mutate-shards.ts ObjectLiteral at 212:14: killed by T059 [M9], [M14]
  - survivor: tools/mutate-shards.ts ArrowFunction at 215:17: killed by T059 [M9]
  - survivor: tools/mutate-shards.ts MethodExpression at 216:5: killed by T059 [M15]
  - survivor: tools/mutate-shards.ts StringLiteral at 216:9: killed by T059 [M9]
  - survivor: tools/mutate-shards.ts ArrayDeclaration at 216:16: killed by T059 [M9]
  - survivor: tools/mutate-shards.ts StringLiteral at 216:17: killed by T059 [M9]
  - survivor: tools/mutate-shards.ts StringLiteral at 216:29: killed by T059 [M9]
  - survivor: tools/mutate-shards.ts StringLiteral at 217:14: killed by T059 [M9]
  - survivor: tools/mutate-shards.ts ArrowFunction at 218:15: killed by T059 [M9]
  - survivor: tools/mutate-shards.ts ConditionalExpression at 218:25: killed by T059 [M15] (mutant `true`)
  - survivor: tools/mutate-shards.ts ConditionalExpression at 218:25: killed by T059 [M9] (mutant `false`)
  - survivor: tools/mutate-shards.ts EqualityOperator at 218:25: killed by T059 [M9]
  - survivor: tools/mutate-shards.ts StringLiteral at 218:34: killed by T059 [M15]
  - survivor: tools/mutate-shards.ts BlockStatement at 219:25: killed by T059 [M9]
  - survivor: tools/mutate-shards.ts BlockStatement at 220:9: killed by T059 [M9]
  - survivor: tools/mutate-shards.ts StringLiteral at 221:33: equivalent: an empty encoding returns a Buffer, which JSON.parse reads as the same text
  - survivor: tools/mutate-shards.ts BlockStatement at 222:21: killed by T059 [M12]
  - survivor: tools/mutate-shards.ts ConditionalExpression at 224:9: killed by T059 [M12] (mutant `true`)
  - survivor: tools/mutate-shards.ts ConditionalExpression at 224:9: killed by T059 [M11] (mutant `false`)
  - survivor: tools/mutate-shards.ts LogicalOperator at 224:9: killed by T059 [M12] (mutant `error instanceof Error && 'code' in error || error.code === 'ENOENT'`)
  - survivor: tools/mutate-shards.ts ConditionalExpression at 224:9: equivalent: every error readFileSync throws is an Error with a code, so the first two conjuncts are always true (mutant `true`)
  - survivor: tools/mutate-shards.ts LogicalOperator at 224:9: equivalent: as the ConditionalExpression at 224:9 over the first two conjuncts (mutant `error instanceof Error || 'code' in error`)
  - survivor: tools/mutate-shards.ts StringLiteral at 225:9: killed by T059 [M11]
  - survivor: tools/mutate-shards.ts ConditionalExpression at 226:9: killed by T059 [M12]
  - survivor: tools/mutate-shards.ts EqualityOperator at 226:9: killed by T059 [M11], [M12]
  - survivor: tools/mutate-shards.ts StringLiteral at 226:24: killed by T059 [M11]
  - survivor: tools/mutate-shards.ts BlockStatement at 227:9: killed by T059 [M11]
  - survivor: tools/mutate-shards.ts LogicalOperator at 238:33: killed by T059 [M10]
  - survivor: tools/mutate-shards.ts StringLiteral at 238:52: killed by T059 [M9]
  - survivor: tools/mutate-shards.ts ConditionalExpression at 240:9 (2 mutants): killed by T059 [M9], [M11]
  - survivor: tools/mutate-shards.ts BlockStatement at 240:20: killed by T059 [M9], [M11]
  - survivor: tools/mutate-shards.ts StringLiteral at 241:28: killed by T059 [M9], [M11]
  - survivor: tools/mutate-shards.ts BlockStatement at 242:12: killed by T059 [M9], [M11]
  - survivor: tools/mutate-shards.ts StringLiteral at 243:28: killed by T059 [M9], [M11]
  - survivor: tools/nx-native-cache.ts BlockStatement at 32:11: equivalent: the empty block returns undefined, which the filter reads as false, as before
  - survivor: tools/nx-native-cache.ts BlockStatement at 68:67: killed by T059 [N1], [N3]
  - survivor: tools/nx-native-cache.ts ConditionalExpression at 69:7: killed by T059 [N1], [N3]
  - survivor: tools/nx-native-cache.ts ConditionalExpression at 78:7: killed by T059 [N1] (mutant `true`)
  - survivor: tools/nx-native-cache.ts ConditionalExpression at 78:7: killed by T059 [N2] (mutant `false`)
  - survivor: tools/nx-native-cache.ts EqualityOperator at 78:7: killed by T059 [N1], [N2]
  - survivor: tools/nx-native-cache.ts BlockStatement at 78:26: killed by T059 [N2]
  - survivor: tools/nx-native-cache.ts StringLiteral at 83:53: killed by T059 [N1]
  - survivor: tools/nx-native-cache.ts StringLiteral at 84:5: killed by T059 [N3]
  - survivor: tools/nx-native-cache.ts MethodExpression at 86:16: killed by T059 [N1]
  - survivor: tools/nx-native-cache.ts StringLiteral at 86:27: killed by T059 [N1]
  - survivor: tools/nx-native-cache.ts StringLiteral at 88:13: killed by T059 [N1]
  - survivor: tools/nx-native-cache.ts StringLiteral at 90:21: killed by T059 [N1]
  - survivor: tools/nx-native-cache.ts ObjectLiteral at 92:10: killed by T059 [N1]
  - survivor: tools/nx-native-cache.ts BlockStatement at 98:53: killed by T059 [N1], [N4]
  - survivor: tools/nx-native-cache.ts StringLiteral at 100:34: killed by T059 [N1]
  - survivor: tools/nx-native-cache.ts StringLiteral at 100:54: equivalent: an empty encoding returns a Buffer, which JSON.parse reads as the same text
  - survivor: tools/nx-native-cache.ts ConditionalExpression at 104:5 (5 mutants): killed by T059 [N4], [N5]
  - survivor: tools/nx-native-cache.ts LogicalOperator at 104:5 (3 mutants): killed by T059 [N4], [N5]
  - survivor: tools/nx-native-cache.ts EqualityOperator at 104:5: killed by T059 [N4], [N5]
  - survivor: tools/nx-native-cache.ts StringLiteral at 104:25: killed by T059 [N4], [N5]
  - survivor: tools/nx-native-cache.ts ConditionalExpression at 105:5: killed by T059 [N4], [N5]
  - survivor: tools/nx-native-cache.ts EqualityOperator at 105:5: killed by T059 [N4], [N5]
  - survivor: tools/nx-native-cache.ts BooleanLiteral at 106:5: killed by T059 [N4], [N5]
  - survivor: tools/nx-native-cache.ts StringLiteral at 106:7: killed by T059 [N4], [N5]
  - survivor: tools/nx-native-cache.ts ConditionalExpression at 107:5: killed by T059 [N4], [N5]
  - survivor: tools/nx-native-cache.ts EqualityOperator at 107:5: killed by T059 [N4], [N5]
  - survivor: tools/nx-native-cache.ts StringLiteral at 107:33: killed by T059 [N4], [N5]
  - survivor: tools/nx-native-cache.ts BlockStatement at 108:5: killed by T059 [N4], [N5]
  - survivor: tools/nx-native-cache.ts StringLiteral at 109:21: killed by T059 [N4], [N5]
  - survivor: tools/nx-native-cache.ts ConditionalExpression at 127:9: killed by T059 [N6]
  - survivor: tools/nx-native-cache.ts BlockStatement at 127:32: killed by T059 [N6]
  - survivor: tools/nx-native-cache.ts Regex at 136:85: killed by T059 [N7]
  - survivor: tools/nx-native-cache.ts ConditionalExpression at 143:5: killed by T059 [N9] (mutant `true`)
  - survivor: tools/nx-native-cache.ts ConditionalExpression at 143:5: killed by T059 [N8] (mutant `false`)
  - survivor: tools/nx-native-cache.ts BlockStatement at 143:23: killed by T059 [N8]
  - survivor: tools/nx-native-cache.ts BlockStatement at 144:62: killed by T059 [N8]
  - survivor: tools/nx-native-cache.ts StringLiteral at 145:26: killed by T059 [N8]
  - survivor: tools/local-paths.ts StringLiteral at 111:15: killed by T059 [L1]
  - survivor: tools/local-paths.ts StringLiteral at 118:7: killed by T059 [L2]
  - survivor: tools/local-paths.ts StringLiteral at 118:24: killed by T059 [L2]
  - survivor: tools/local-paths.ts LogicalOperator at 118:40: killed by T059 [L2]
  - survivor: tools/local-paths.ts OptionalChaining at 118:40: killed by T059 [L2]
  - survivor: tools/local-paths.ts MethodExpression at 118:64: killed by T059 [L2]
  - survivor: tools/local-paths.ts MethodExpression at 122:10: equivalent: the untrimmed output only adds an empty third line, which the destructuring ignores
  - survivor: tools/local-paths.ts StringLiteral at 126:58: equivalent: an empty encoding returns a Buffer, which JSON.parse reads as the same text
  - survivor: tools/local-paths.ts LogicalOperator at 129:5 (3 mutants): killed by T059 [L4]
  - survivor: tools/local-paths.ts ConditionalExpression at 129:5 (4 mutants): killed by T059 [L4]
  - survivor: tools/local-paths.ts ConditionalExpression at 130:5: killed by T059 [L4]
  - survivor: tools/local-paths.ts ConditionalExpression at 132:5: killed by T059 [L4]
  - survivor: tools/local-paths.ts BlockStatement at 133:5: killed by T059 [L4]
  - survivor: tools/local-paths.ts StringLiteral at 134:21: killed by T059 [L4]
  - survivor: tools/local-paths.ts ArrayDeclaration at 143:12: killed by T059 [L5]
  - survivor: tools/local-paths.ts MethodExpression at 146:10: killed by T059 [L6]
  - survivor: tools/local-paths.ts StringLiteral at 147:37: killed by T059 [L6]
  - survivor: tools/local-paths.ts StringLiteral at 156:22: equivalent: git prints one line for each of the two options, so the fallback never applies
  - survivor: tools/local-paths.ts StringLiteral at 156:37: equivalent: as 156:22
  - survivor: tools/local-paths.ts ConditionalExpression at 172:7: killed by T059 [L1]
  - survivor: tools/local-paths.ts StringLiteral at 173:13: killed by T059 [L1]
  - survivor: tools/local-paths.ts StringLiteral at 173:57: killed by T059 [L1]
  - survivor: tools/local-paths.ts StringLiteral at 186:13: killed by T059 [L2]
  - survivor: tools/local-paths.ts Regex at 186:47: killed by T059 [L3] (mutant `/\s/g`)
  - survivor: tools/local-paths.ts Regex at 186:47: killed by T059 [L2] (mutant `/\S+/g`)
  - survivor: tools/local-paths.ts StringLiteral at 186:55: killed by T059 [L2]
  - survivor: tools/local-paths.ts BlockStatement at 201:21: killed by T059 [L7]
  - survivor: tools/local-paths.ts StringLiteral at 202:28: killed by T059 [L7]
