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
  232 (198 survived, 34 no coverage) after them. Where several lines share a position, each names its replacements.
  Three functions changed shape for T059's tests, with no change in behaviour: `npm` in `check-replay.ts` takes the
  platform, so the Windows branch runs on any host; `locateEntry` in `nx-native-cache.ts` takes the binding package, so
  the entry-name test runs on Linux with Linux's package; and `nxVersion` takes the manifest path, so a test hands it
  invalid manifests. For T062's tests, `runCmdcProcess` in `cmdc-panel-child.ts` and `runOpencodeProcess` in
  `opencode-panel-child.ts` are exported and take the platform, so their Windows branch runs on any host, with no
  change in behaviour; and T062 removed `isGatedAgent` from `.commandcode/mods/oracle/decide.ts`, with the set only it
  read, since nothing called it. The tests that kill them, by file under `tools/` for T059's and under the file's own
  folder for T062's (`.claude/hooks/`, `.claude/mods/oracle-guard/.node-test/`, `.claude/mods/oracle-scrub/.node-test/`,
  `.commandcode/mods/oracle/`, `tools/`):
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
  - [H1] `hook-input.test.ts`, "the refusal names what the input is not"
  - [H2] `oracle-hand-back.test.ts`, "a clean hand-back writes nothing"
  - [H3] `oracle-guard.test.ts`, "imported where Node.js has no script path, the hook runs nothing"
  - [H4] `oracle-hand-back.test.ts`, "imported where Node.js has no script path, the hook runs nothing"
  - [G1] `decide.test.ts`, "a Read without a file path is let through"
  - [G2] `decide.test.ts`, "without a project directory, a cwd named undefined is not the project directory"
  - [G3] `decide.test.ts`, "without a cwd, a project directory named undefined is not the cwd"
  - [G4] `decide.test.ts`, "without a project directory, the curator may not write even below a cwd named undefined"
  - [G5] `decide.test.ts`, "the curator's relative write resolves against its cwd, not the project directory"
  - [G6] `paths.test.ts`, "a drive inside a relative path does not root it"
  - [G7] `paths.test.ts`, "a path rooted without a drive stays without one when the base has none"
  - [G8] `paths.test.ts`, "a resolved path that only ends in a drive-like segment gets no trailing separator"
  - [S1] `scrub.test.ts`, "shell output ignores a missing result"
  - [S2] `scrub.test.ts`, "a call is not aimed at the store by a non-string value whose text names it"
  - [K1] `firewall.test.ts`, "decide: each tool is judged by its own fields", "holds powershell and monitor_command to the
    overlap threshold"
  - [K2] `firewall.test.ts`, the same suite, "holds the curator to the store with edit_file"
  - [K3] `firewall.test.ts`, the same suite, "does not inspect the free text of the message tools"
  - [K4] `firewall.test.ts`, the same suite, "reads the path field of edit_file, glob and grep"
  - [K5] `firewall.test.ts`, the same suite, "reads every string, key and nested value of an unknown tool"
  - [K6] `firewall.test.ts`, the same suite, "reads only the command of a shell call"
  - [K7] `firewall.test.ts`, the same suite, "lets only read_file through to the listing"
  - [K8] `firewall.test.ts`, the same suite, "denies the curator a write that names no path, even from inside the store"
  - [K9] `firewall.test.ts`, the same suite, "gives the whole denial with every permitted route"
  - [K10] `firewall.test.ts`, "decide: the store tools exception takes one plain command", "takes any run of blanks
    between the words and after the last"
  - [K11] `firewall.test.ts`, the same suite, "takes several arguments"
  - [K12] `firewall.test.ts`, the same suite, "refuses a command before it or after it"
  - [K13] `firewall.test.ts`, "decide: the overlap threshold", "applies to the overlap tool only"
  - [K14] `firewall.test.ts`, the same suite, "refuses --min-words without a value"
  - [K15] `firewall.test.ts`, the same suite, "reads the whole value after any run of blanks"
  - [K16] `firewall.test.ts`, "isListing: segments", "drops empty and dot segments"
  - [K17] `firewall.test.ts`, the same suite, "refuses a path with two store segments"
  - [K18] `firewall.test.ts`, the same suite, "refuses the store folder alone"
  - [K19] `firewall.test.ts`, "record fields", "null is not a record"
  - [K20] `firewall.test.ts`, the same suite, "a field that is not a string reads as missing"
  - [K21] `firewall.test.ts`, "scrub: lines and mentions", "finds the store folder alone, as a header, or at the end of
    a path"
  - [K22] `firewall.test.ts`, the same suite, "judges each LF line on its own"
  - [K23] `firewall.test.ts`, the same suite, "finds a store path inside a quoted path further in a line"
  - [K24] `firewall.test.ts`, the same suite, "finds a relative store path that starts a space-separated token"
  - [K25] `firewall.test.ts`, the same suite, "keeps a longer name that ends in the store name"
  - [K26] `firewall.test.ts`, the same suite, "a relative store path at the start of a line is a mention"
  - [K27] `firewall.test.ts`, the same suite, "a call is aimed at the store when any one of its values names it"
  - [K28] `firewall.test.ts`, the same suite, "a call is not aimed at the store by a non-string value whose text names
    it"
  - [P1] `cmdc-panel-child.test.ts`, "on Windows cmdc starts as cmdc.CMD through a shell, with each argument whole, and
    its reply comes back as text"
  - [P2] `cmdc-panel-child.test.ts`, "cmdc's stderr reaches the wrapper's stderr, and its exit code comes back"
  - [P3] `cmdc-panel-child.test.ts`, "a cmdc that does not start is named on stderr and counts as exit code 1"
  - [P4] `cmdc-panel-child.test.ts`, "run as a command, cmdc gets the fixed and forwarded args, its reply is written,
    and the wrapper exits 0"
  - [P5] `opencode-panel-child.test.ts`, "on Windows opencode starts as opencode.cmd through a shell, with each argument
    whole, and its events come back as text"
  - [P6] `opencode-panel-child.test.ts`, "opencode's stderr reaches the wrapper's stderr, and its exit code comes back"
  - [P7] `opencode-panel-child.test.ts`, "an opencode that does not start is named on stderr and counts as exit code 1"
  - [P8] `opencode-panel-child.test.ts`, "run as a command, opencode gets the fixed and forwarded args, its reply is
    written, and the wrapper exits 0"
  - [P9] `opencode-panel-child.test.ts`, "a JSON null and text events without a text string are not the reply"
  - [P10] `panel-file.test.ts`, "an output line that does not start its line is no output line"
  - [P11] `panel-file.test.ts`, "a fence with text after its closing line is written as it came"
  - [P12] `panel-file.test.ts`, "a fence after other text is written as it came"
  - [P13] `panel-file.test.ts`, "a fenced reply without a final newline is written without its fence lines"
  - [P14] `panel-file.test.ts`, "a fence mark inside a line of the block does not keep the fence lines"
  - [T1] `mod-types-hash.test.ts`, "an entry of the snapshot that is neither a file nor a folder does not count"
  - [T2] `mod-types-hash.test.ts`, "a mod whose engine-written types lack the version file fails the check as missing
    it"
  - [T3] `mod-types-hash.test.ts`, "a version line with text before or after it is not well formed"
  - [T4] `mod-types-hash.test.ts`, "each part of the version may have several digits"
  - [T5] `mod-types-hash.test.ts`, "run as a command without arguments, it checks the mods and prints each note on
    stdout" (it runs a copy of the tool in a repository of its own)
  - [T6] `mod-types-hash.test.ts`, "imported where Node.js has no script path, it runs no command"
  - [T7] `mod-types-hash.test.ts`, "imported as a module, it runs no command"
  - [U1] `public-paths.test.ts`, "each placeholder account is allowed by name"
  - [U2] `public-paths.test.ts`, "a drive path whose first folder only ends in users or home is a finding"
  - [U3] `public-paths.test.ts`, "a system folder name further down a drive path, or written without its space, is no
    system folder"
  - [U4] `public-paths.test.ts`, "only the working files the local-paths filter names are scanned as it stores them,
    whatever the files are called"
  - [U5] `public-paths.test.ts`, "--staged and --rev scan what git stores, without the local-paths filter"
  - [U6] `public-paths.test.ts`, "a file named like a test only in its middle, and a .node-test folder at the root, are
    judged by the test-file rule"
  - [U7] `public-paths.test.ts`, "a staged file larger than a few hundred bytes is read whole"
  - [U8] `public-paths.test.ts`, "a git failure names git's own trimmed error"
  - [U9] `public-paths.test.ts`, "an option with the wrong number of values is refused with the whole usage"
  - [U10] `public-paths.test.ts`, "run as a command, it prints each finding on stdout and exits 1"
  - [U11] `public-paths.test.ts`, "run as a command with an unknown argument, it prints the refusal on stderr and exits
    2"
  - [U12] `public-paths.test.ts`, "imported as a module, it runs no scan"
  - [O1] `source-overlap.test.ts`, "a permitted phrase that ends the text is masked too"
  - [O2] `source-overlap.test.ts`, "imported where Node.js has no script path, it runs no command"
  - [O3] `store-check.test.ts`, "a link target that is not valid percent-encoding is kept as written"
  - [O4] `store-check.test.ts`, "a named entry with no problem is OK, with nothing listed"
  - [O5] `store-check.test.ts`, "a folder of the store without an index.md is no entry"
  - [O6] `store-check.test.ts`, "run as a command, it checks the store folder at the root of its repository" (it runs
    a copy of the tool in a repository of its own, with a made-up store)
  - [O7] `store-check.test.ts`, "imported where Node.js has no script path, it runs no check"
  - [O8] `temp-dir.test.ts`, "a folder made by tempDir and removed before the process exits lets it exit cleanly"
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
  - survivor: .claude/hooks/hook-input.ts StringLiteral at 21:25: killed by T062 [H1]
  - survivor: .claude/hooks/hook-input.ts StringLiteral at 39:52: equivalent: an empty encoding returns a Buffer, which JSON.parse reads as the same text
  - survivor: .claude/hooks/oracle-guard.ts StringLiteral at 24:57: equivalent: an empty encoding returns a Buffer, which JSON.parse in ownerFromMeta reads as the same text
  - survivor: .claude/hooks/oracle-guard.ts BlockStatement at 25:11: equivalent: the empty catch block returns undefined, as the original does
  - survivor: .claude/hooks/oracle-guard.ts ConditionalExpression at 53:3: killed by T062 [H3]: imported from --eval, process.argv[1] is undefined, so the mutant calls basename(undefined), which throws
  - survivor: .claude/hooks/oracle-hand-back.ts BlockStatement at 55:11: equivalent: the empty catch block returns undefined, as the original does
  - survivor: .claude/hooks/oracle-hand-back.ts ConditionalExpression at 161:9: killed by T062 [H2]
  - survivor: .claude/hooks/oracle-hand-back.ts ConditionalExpression at 187:3: killed by T062 [H4], as at oracle-guard.ts 53:3
  - survivor: .claude/mods/oracle-guard/hooks/decide.ts OptionalChaining at 129:16: killed by T062 [G1]: an empty path has no segments, so the mutant throws
  - survivor: .claude/mods/oracle-guard/hooks/decide.ts BlockStatement at 199:11: equivalent: the empty catch block returns undefined, as the original does
  - survivor: .claude/mods/oracle-guard/hooks/decide.ts ConditionalExpression at 209:5: equivalent: the search tool set never holds undefined, so it answers false either way
  - survivor: .claude/mods/oracle-guard/hooks/decide.ts ConditionalExpression at 237:5: killed by T062 [G2], [G3]: resolvePath reads a missing directory as the text undefined (mutant `true` for both checks)
  - survivor: .claude/mods/oracle-guard/hooks/decide.ts LogicalOperator at 237:5: killed by T062 [G2], [G3]
  - survivor: .claude/mods/oracle-guard/hooks/decide.ts ConditionalExpression at 237:5: killed by T062 [G3] (mutant `true` for the cwd check)
  - survivor: .claude/mods/oracle-guard/hooks/decide.ts ConditionalExpression at 238:5: killed by T062 [G2]
  - survivor: .claude/mods/oracle-guard/hooks/decide.ts ConditionalExpression at 272:7: killed by T062 [G4]
  - survivor: .claude/mods/oracle-guard/hooks/decide.ts ConditionalExpression at 277:7: killed by T062 [G4]
  - survivor: .claude/mods/oracle-guard/hooks/decide.ts LogicalOperator at 278:19: killed by T062 [G5]
  - survivor: .claude/mods/oracle-guard/hooks/decide.ts StringLiteral at 278:45: equivalent: store is set only when projectDir is, so the fallback is never read (no coverage)
  - survivor: .claude/mods/oracle-guard/hooks/paths.ts Regex at 3:19: killed by T062 [G6]
  - survivor: .claude/mods/oracle-guard/hooks/paths.ts OptionalChaining at 33:15: killed by T062 [G7]
  - survivor: .claude/mods/oracle-guard/hooks/paths.ts Regex at 33:15: killed by T062 [G7]
  - survivor: .claude/mods/oracle-guard/hooks/paths.ts StringLiteral at 33:47: killed by T062 [G7] (no coverage before it)
  - survivor: .claude/mods/oracle-guard/hooks/paths.ts Regex at 43:10: killed by T062 [G8]
  - survivor: .claude/mods/oracle-scrub/hooks/scrub.ts ConditionalExpression at 39:7: killed by T062 [S1]: the mutant reads the entries of undefined, which throws
  - survivor: .claude/mods/oracle-scrub/hooks/scrub.ts ConditionalExpression at 59:16: killed by T062 [S2]
  - survivor: .commandcode/mods/oracle/decide.ts ArrayDeclaration at 11:51: removed by T062: the set fed only isGatedAgent, which nothing called
  - survivor: .commandcode/mods/oracle/decide.ts StringLiteral at 15:3: killed by T062 [K1]
  - survivor: .commandcode/mods/oracle/decide.ts StringLiteral at 16:3: killed by T062 [K1]
  - survivor: .commandcode/mods/oracle/decide.ts StringLiteral at 18:64: killed by T062 [K2]
  - survivor: .commandcode/mods/oracle/decide.ts StringLiteral at 22:3: killed by T062 [K3]
  - survivor: .commandcode/mods/oracle/decide.ts StringLiteral at 23:3: killed by T062 [K3]
  - survivor: .commandcode/mods/oracle/decide.ts StringLiteral at 24:3: killed by T062 [K3]
  - survivor: .commandcode/mods/oracle/decide.ts StringLiteral at 25:3: killed by T062 [K3]
  - survivor: .commandcode/mods/oracle/decide.ts Regex at 29:3 (6 mutants): killed by T062 [K12] (without the start or the end anchor), [K10] (one blank after node, one blank before an argument, no blank at the end) and [K11] (at most one argument)
  - survivor: .commandcode/mods/oracle/decide.ts ArrayDeclaration at 34:14: killed by T062 [K4]
  - survivor: .commandcode/mods/oracle/decide.ts StringLiteral at 34:15: killed by T062 [K4]
  - survivor: .commandcode/mods/oracle/decide.ts StringLiteral at 35:10: killed by T062 [K4]
  - survivor: .commandcode/mods/oracle/decide.ts StringLiteral at 36:18: killed by T062 [K4]
  - survivor: .commandcode/mods/oracle/decide.ts StringLiteral at 41:3: killed by T062 [K9]
  - survivor: .commandcode/mods/oracle/decide.ts StringLiteral at 42:3: killed by T062 [K9]
  - survivor: .commandcode/mods/oracle/decide.ts StringLiteral at 43:3: killed by T062 [K9]
  - survivor: .commandcode/mods/oracle/decide.ts StringLiteral at 44:3: killed by T062 [K9]
  - survivor: .commandcode/mods/oracle/decide.ts StringLiteral at 45:3: killed by T062 [K9]
  - survivor: .commandcode/mods/oracle/decide.ts StringLiteral at 46:8: killed by T062 [K9]
  - survivor: .commandcode/mods/oracle/decide.ts ConditionalExpression at 73:39: killed by T062 [K19], [K5]
  - survivor: .commandcode/mods/oracle/decide.ts ConditionalExpression at 82:10: killed by T062 [K20]
  - survivor: .commandcode/mods/oracle/decide.ts MethodExpression at 98:20: killed by T062 [K16]
  - survivor: .commandcode/mods/oracle/decide.ts ConditionalExpression at 100:26 (2 mutants): killed by T062 [K16]
  - survivor: .commandcode/mods/oracle/decide.ts LogicalOperator at 100:26: killed by T062 [K16]
  - survivor: .commandcode/mods/oracle/decide.ts StringLiteral at 100:38: killed by T062 [K16]
  - survivor: .commandcode/mods/oracle/decide.ts ConditionalExpression at 100:44: killed by T062 [K16]
  - survivor: .commandcode/mods/oracle/decide.ts StringLiteral at 100:56: killed by T062 [K16]
  - survivor: .commandcode/mods/oracle/decide.ts ConditionalExpression at 103:5: killed by T062 [K17]
  - survivor: .commandcode/mods/oracle/decide.ts OptionalChaining at 105:5: killed by T062 [K18]: the store folder alone has no segment before it, so the mutant throws
  - survivor: .commandcode/mods/oracle/decide.ts OptionalChaining at 106:5: equivalent: it is read only when the segment before the last is the store folder, so a last segment exists
  - survivor: .commandcode/mods/oracle/decide.ts ConditionalExpression at 111:7: killed by T062 [K5]
  - survivor: .commandcode/mods/oracle/decide.ts ConditionalExpression at 119:7: killed by T062 [K5]
  - survivor: .commandcode/mods/oracle/decide.ts ArrayDeclaration at 120:12: killed by T062 [K8]: the mutant's text stands in for a path that is not a string, and from a cwd inside the store it resolves inside it
  - survivor: .commandcode/mods/oracle/decide.ts ArrowFunction at 123:40: killed by T062 [K5] (no coverage before it)
  - survivor: .commandcode/mods/oracle/decide.ts ArrayDeclaration at 123:57: killed by T062 [K5] (no coverage before it)
  - survivor: .commandcode/mods/oracle/decide.ts ConditionalExpression at 130:7: killed by T062 [K6]
  - survivor: .commandcode/mods/oracle/decide.ts BlockStatement at 130:38: killed by T062 [K6]
  - survivor: .commandcode/mods/oracle/decide.ts StringLiteral at 131:55: equivalent: neither the empty fallback nor the mutant's text names the store or a store tool, and no shell tool writes (no coverage)
  - survivor: .commandcode/mods/oracle/decide.ts ArrayDeclaration at 140:44: equivalent: the mutant's text names no store, and no message tool writes, so every verdict stays the same
  - survivor: .commandcode/mods/oracle/decide.ts StringLiteral at 146:22: killed by T062 [K13]
  - survivor: .commandcode/mods/oracle/decide.ts Regex at 147:26 (3 mutants): killed by T062 [K14] (the value made required) and [K15] (one blank, one character)
  - survivor: .commandcode/mods/oracle/decide.ts StringLiteral at 162:39: equivalent: no agent set holds the mutant's text, so a missing agent type is judged alike
  - survivor: .commandcode/mods/oracle/decide.ts StringLiteral at 163:61: equivalent: the mutant's text holds neither the overlap tool's name nor a store tool command, so a missing command is judged alike
  - survivor: .commandcode/mods/oracle/decide.ts ConditionalExpression at 173:7: killed by T062 [K8]
  - survivor: .commandcode/mods/oracle/decide.ts StringLiteral at 173:16: killed by T062 [K8]
  - survivor: .commandcode/mods/oracle/decide.ts MethodExpression at 176:12: equivalent: every write tool names one path field, so every and some agree
  - survivor: .commandcode/mods/oracle/decide.ts ConditionalExpression at 187:5: killed by T062 [K7]
  - survivor: .commandcode/mods/oracle/decide.ts StringLiteral at 188:59: equivalent: neither the empty fallback nor the mutant's text is the listing
  - survivor: .commandcode/mods/oracle/decide.ts BlockStatement at 207:70: removed by T062: isGatedAgent had no caller (no coverage)
  - survivor: .commandcode/mods/oracle/decide.ts LogicalOperator at 208:27: removed by T062: as 207:70
  - survivor: .commandcode/mods/oracle/decide.ts StringLiteral at 208:40: removed by T062: as 207:70
  - survivor: .commandcode/mods/oracle/scrub.ts Regex at 10:3 (4 mutants): killed by T062 [K21]
  - survivor: .commandcode/mods/oracle/scrub.ts Regex at 16:29 (6 mutants): killed by T062 [K23] (no separator after the first form), [K26] (no line start), [K25] (any non-blank before) and [K24] (the three mutants of the character after the separator)
  - survivor: .commandcode/mods/oracle/scrub.ts Regex at 27:12: killed by T062 [K22]
  - survivor: .commandcode/mods/oracle/scrub.ts MethodExpression at 33:10: killed by T062 [K27]
  - survivor: .commandcode/mods/oracle/scrub.ts ConditionalExpression at 34:16: killed by T062 [K28]
  - survivor: tools/cmdc-panel-child.ts ConditionalExpression at 90:21: killed by T062 [P1]: without the shell the PATH holds no cmdc
  - survivor: tools/cmdc-panel-child.ts StringLiteral at 90:42: killed by T062 [P1]
  - survivor: tools/cmdc-panel-child.ts StringLiteral at 92:17: killed by T062 [P1] (no coverage before it)
  - survivor: tools/cmdc-panel-child.ts ArrowFunction at 93:26: killed by T062 [P1] (no coverage before it)
  - survivor: tools/cmdc-panel-child.ts StringLiteral at 93:35: killed by T062 [P1] (no coverage before it)
  - survivor: tools/cmdc-panel-child.ts ObjectLiteral at 94:5: killed by T062 [P1]
  - survivor: tools/cmdc-panel-child.ts StringLiteral at 96:17: killed by T062 [P1]: without the encoding stdout comes back as a Buffer
  - survivor: tools/cmdc-panel-child.ts ArrayDeclaration at 98:14: killed by T062 [P2]
  - survivor: tools/cmdc-panel-child.ts StringLiteral at 98:23: equivalent: Node.js treats an empty stdio entry as a pipe, as the original asks
  - survivor: tools/cmdc-panel-child.ts StringLiteral at 98:31: killed by T062 [P2]: an empty entry pipes stderr instead of passing it through
  - survivor: tools/cmdc-panel-child.ts ArithmeticOperator at 99:18 (2 mutants): killed by T062 [P1]: a 64-byte buffer is too small for the reply
  - survivor: tools/cmdc-panel-child.ts ConditionalExpression at 103:7: killed by T062 [P1] (mutant `true`)
  - survivor: tools/cmdc-panel-child.ts ConditionalExpression at 103:7: killed by T062 [P3] (mutant `false`)
  - survivor: tools/cmdc-panel-child.ts EqualityOperator at 103:7: killed by T062 [P1]
  - survivor: tools/cmdc-panel-child.ts BlockStatement at 103:34: killed by T062 [P3] (no coverage before it)
  - survivor: tools/cmdc-panel-child.ts StringLiteral at 104:26: killed by T062 [P3] (no coverage before it)
  - survivor: tools/cmdc-panel-child.ts ObjectLiteral at 107:10: killed by T062 [P1]
  - survivor: tools/cmdc-panel-child.ts LogicalOperator at 107:22: killed by T062 [P2]
  - survivor: tools/cmdc-panel-child.ts MethodExpression at 112:5: killed by T062 [P4]
  - survivor: tools/cmdc-panel-child.ts ConditionalExpression at 118:7: killed by T062 [P4]
  - survivor: tools/opencode-panel-child.ts BlockStatement at 103:11: equivalent: the empty catch block returns undefined, as the original does
  - survivor: tools/opencode-panel-child.ts ConditionalExpression at 111:5: killed by T062 [P9]
  - survivor: tools/opencode-panel-child.ts ConditionalExpression at 115:5: killed by T062 [P9]
  - survivor: tools/opencode-panel-child.ts ConditionalExpression at 116:5: killed by T062 [P9]
  - survivor: tools/opencode-panel-child.ts ConditionalExpression at 118:5: killed by T062 [P9]
  - survivor: tools/opencode-panel-child.ts ConditionalExpression at 132:21: killed by T062 [P5]: without the shell the PATH holds no opencode
  - survivor: tools/opencode-panel-child.ts StringLiteral at 132:42: killed by T062 [P5]
  - survivor: tools/opencode-panel-child.ts StringLiteral at 134:17: killed by T062 [P5] (no coverage before it)
  - survivor: tools/opencode-panel-child.ts ArrowFunction at 135:26: killed by T062 [P5] (no coverage before it)
  - survivor: tools/opencode-panel-child.ts StringLiteral at 135:35: killed by T062 [P5] (no coverage before it)
  - survivor: tools/opencode-panel-child.ts ObjectLiteral at 136:5: killed by T062 [P5]
  - survivor: tools/opencode-panel-child.ts StringLiteral at 138:17: killed by T062 [P5]: without the encoding stdout comes back as a Buffer
  - survivor: tools/opencode-panel-child.ts ArrayDeclaration at 141:14: killed by T062 [P6]
  - survivor: tools/opencode-panel-child.ts StringLiteral at 141:23: equivalent: Node.js treats an empty stdio entry as a pipe, as the original asks
  - survivor: tools/opencode-panel-child.ts StringLiteral at 141:31: killed by T062 [P6]: an empty entry pipes stderr instead of passing it through
  - survivor: tools/opencode-panel-child.ts ConditionalExpression at 146:7: killed by T062 [P5] (mutant `true`)
  - survivor: tools/opencode-panel-child.ts EqualityOperator at 146:7: killed by T062 [P5]
  - survivor: tools/opencode-panel-child.ts ConditionalExpression at 146:7: killed by T062 [P7] (mutant `false`)
  - survivor: tools/opencode-panel-child.ts BlockStatement at 146:34: killed by T062 [P7] (no coverage before it)
  - survivor: tools/opencode-panel-child.ts StringLiteral at 147:26: killed by T062 [P7] (no coverage before it)
  - survivor: tools/opencode-panel-child.ts ObjectLiteral at 150:10: killed by T062 [P5]
  - survivor: tools/opencode-panel-child.ts LogicalOperator at 150:22: killed by T062 [P6]
  - survivor: tools/opencode-panel-child.ts MethodExpression at 155:5: killed by T062 [P8]
  - survivor: tools/opencode-panel-child.ts ConditionalExpression at 161:7: killed by T062 [P8]
  - survivor: tools/panel-file.ts Regex at 20:23: killed by T062 [P10]
  - survivor: tools/panel-file.ts OptionalChaining at 22:49: equivalent: it is read only when there is exactly one match, so the first exists
  - survivor: tools/panel-file.ts Regex at 89:17 (4 mutants): killed by T062 [P11] (no end anchor), [P12] (no start anchor, or any non-blank before the fence) and [P13] (exactly one blank at the end)
  - survivor: tools/panel-file.ts Regex at 91:34: killed by T062 [P14]
  - survivor: tools/mod-types-hash.ts ConditionalExpression at 25:9: killed by T062 [T1]: a junction is neither a file nor a folder entry
  - survivor: tools/mod-types-hash.ts ArrayDeclaration at 29:12: killed by T062 [T1] (no coverage before it)
  - survivor: tools/mod-types-hash.ts ConditionalExpression at 38:7: killed by T062 [T2]: the mutant reads the missing file and throws ENOENT instead
  - survivor: tools/mod-types-hash.ts BlockStatement at 38:26: killed by T062 [T2] (no coverage before it)
  - survivor: tools/mod-types-hash.ts Regex at 44:10 (4 mutants): killed by T062 [T3] (no start or end anchor) and [T4] (one digit in the first or second part)
  - survivor: tools/mod-types-hash.ts StringLiteral at 45:18: equivalent: split always returns a first element, so the fallback never applies (no coverage)
  - survivor: tools/mod-types-hash.ts MethodExpression at 66:25: equivalent: a file at the top of the mods folder has no .claude-plugin/types below it, so the existsSync filter drops it anyway
  - survivor: tools/mod-types-hash.ts ConditionalExpression at 103:3: killed by T062 [T7] (mutant `true` for the whole condition)
  - survivor: tools/mod-types-hash.ts LogicalOperator at 103:3: killed by T062 [T7]
  - survivor: tools/mod-types-hash.ts ConditionalExpression at 103:3: killed by T062 [T6] (mutant `true` for the argv check)
  - survivor: tools/mod-types-hash.ts ConditionalExpression at 104:3: killed by T062 [T7]
  - survivor: tools/mod-types-hash.ts ConditionalExpression at 110:14: killed by T062 [T5]
  - survivor: tools/mod-types-hash.ts BlockStatement at 115:10: killed by T062 [T5] (no coverage before it)
  - survivor: tools/mod-types-hash.ts BlockStatement at 116:41: killed by T062 [T5] (no coverage before it)
  - survivor: tools/mod-types-hash.ts CallExpression at 117:7: killed by T062 [T5] (no coverage before it)
  - survivor: tools/public-paths.ts ArrayDeclaration at 19:55: killed by T062 [U1]: the older test reads the accounts from the list it tests
  - survivor: tools/public-paths.ts StringLiteral at 31:68: equivalent: the account group takes part in every match, so the fallback never applies (no coverage)
  - survivor: tools/public-paths.ts Regex at 41:3: killed by T062 [U2]
  - survivor: tools/public-paths.ts Regex at 43:3 (2 mutants): killed by T062 [U3]
  - survivor: tools/public-paths.ts StringLiteral at 58:32: equivalent: the drive group takes part in every match, so the fallback never applies (no coverage)
  - survivor: tools/public-paths.ts Regex at 67:18 (2 mutants): killed by T062 [U6]
  - survivor: tools/public-paths.ts StringLiteral at 94:63: equivalent: only check-attr reads stdin, and it passes its own input
  - survivor: tools/public-paths.ts ArithmeticOperator at 98:16 (2 mutants): killed by T062 [U7]: a 256-byte buffer is too small for the staged file
  - survivor: tools/public-paths.ts LogicalOperator at 103:40: killed by T062 [U8]
  - survivor: tools/public-paths.ts MethodExpression at 103:64: killed by T062 [U8]
  - survivor: tools/public-paths.ts StringLiteral at 130:16: killed by T062 [U4]
  - survivor: tools/public-paths.ts StringLiteral at 133:12: killed by T062 [U4]
  - survivor: tools/public-paths.ts MethodExpression at 136:5: killed by T062 [U4]
  - survivor: tools/public-paths.ts ArrowFunction at 137:7: killed by T062 [U4]
  - survivor: tools/public-paths.ts ConditionalExpression at 137:26 (3 mutants): killed by T062 [U4]: each takes the file named filter, or no file, for a filtered one
  - survivor: tools/public-paths.ts LogicalOperator at 137:26: killed by T062 [U4]
  - survivor: tools/public-paths.ts EqualityOperator at 137:26: killed by T062 [U4]
  - survivor: tools/public-paths.ts ArithmeticOperator at 137:26: killed by T062 [U4]
  - survivor: tools/public-paths.ts ConditionalExpression at 137:45: killed by T062 [U4]
  - survivor: tools/public-paths.ts EqualityOperator at 137:45: killed by T062 [U4]
  - survivor: tools/public-paths.ts ArithmeticOperator at 137:52: killed by T062 [U4]
  - survivor: tools/public-paths.ts StringLiteral at 137:67: killed by T062 [U4]
  - survivor: tools/public-paths.ts StringLiteral at 142:15: killed by T062 [U9], [U11]
  - survivor: tools/public-paths.ts BooleanLiteral at 151:20: killed by T062 [U4]
  - survivor: tools/public-paths.ts ConditionalExpression at 155:32: killed by T062 [U9]
  - survivor: tools/public-paths.ts BooleanLiteral at 159:20: killed by T062 [U5]
  - survivor: tools/public-paths.ts LogicalOperator at 163:7: killed by T062 [U9]
  - survivor: tools/public-paths.ts ConditionalExpression at 163:7: killed by T062 [U9]
  - survivor: tools/public-paths.ts ConditionalExpression at 163:29: killed by T062 [U9]
  - survivor: tools/public-paths.ts ConditionalExpression at 163:53: killed by T062 [U9]
  - survivor: tools/public-paths.ts BooleanLiteral at 167:20: killed by T062 [U5]
  - survivor: tools/public-paths.ts StringLiteral at 171:41: killed by T062 [U9]
  - survivor: tools/public-paths.ts ConditionalExpression at 199:19: killed by T062 [U4] (mutant `true`)
  - survivor: tools/public-paths.ts ConditionalExpression at 199:19: equivalent: with no filtered file the roots are read but never used (mutant `false`)
  - survivor: tools/public-paths.ts EqualityOperator at 199:19: killed by T062 [U4]
  - survivor: tools/public-paths.ts ConditionalExpression at 203:14: killed by T062 [U4] (mutant `true`)
  - survivor: tools/public-paths.ts LogicalOperator at 203:14: killed by T062 [U4]
  - survivor: tools/public-paths.ts ConditionalExpression at 203:14: equivalent: roots is undefined only when no file is filtered, and then the second check is true as well (mutant `false`)
  - survivor: tools/public-paths.ts EqualityOperator at 203:14: killed by T062 [U4]
  - survivor: tools/public-paths.ts BooleanLiteral at 203:37: killed by T062 [U4]
  - survivor: tools/public-paths.ts ConditionalExpression at 221:5: killed by T062 [U12] (mutant `true`)
  - survivor: tools/public-paths.ts ConditionalExpression at 221:5: killed by T062 [U10], [U11] (mutant `false`)
  - survivor: tools/public-paths.ts BlockStatement at 221:23: killed by T062 [U10], [U11] (no coverage before it)
  - survivor: tools/public-paths.ts MethodExpression at 223:5: killed by T062 [U10], [U11] (no coverage before it)
  - survivor: tools/public-paths.ts BlockStatement at 225:15: killed by T062 [U10] (no coverage before it)
  - survivor: tools/public-paths.ts StringLiteral at 226:28: killed by T062 [U10] (no coverage before it)
  - survivor: tools/public-paths.ts BlockStatement at 228:15: killed by T062 [U11] (no coverage before it)
  - survivor: tools/public-paths.ts StringLiteral at 229:28: killed by T062 [U11] (no coverage before it)
  - survivor: tools/source-overlap.ts EqualityOperator at 306:21: killed by T062 [O1]
  - survivor: tools/source-overlap.ts BlockStatement at 431:11: equivalent: the empty catch block returns undefined, which both callers negate as they did false
  - survivor: tools/source-overlap.ts ConditionalExpression at 520:3: killed by T062 [O2], as at oracle-guard.ts 53:3
  - survivor: tools/store-check.ts StringLiteral at 14:47: killed by T062 [O6]
  - survivor: tools/store-check.ts StringLiteral at 14:53: killed by T062 [O6]
  - survivor: tools/store-check.ts BlockStatement at 31:11: killed by T062 [O3] (no coverage before it)
  - survivor: tools/store-check.ts ConditionalExpression at 128:7: killed by T062 [O4]
  - survivor: tools/store-check.ts ArrayDeclaration at 153:48: killed by T062 [O5] (no coverage before it)
  - survivor: tools/store-check.ts ConditionalExpression at 171:3: killed by T062 [O7], as at oracle-guard.ts 53:3
  - survivor: tools/temp-dir.ts ArrayDeclaration at 5:24: equivalent: the extra entry is a relative folder no process here makes, and rmSync with force does nothing for a missing folder
  - survivor: tools/temp-dir.ts BooleanLiteral at 9:43: killed by T062 [O8]

## Last checkpoint after T060

The rerun of `tooling` after the wave 19 tooling fixes: T055 (the Command Code oracle mod, whose `scrub.ts` now passes
on the Claude Code scrub module), T056 (`tools/check-replay.ts`) and T057 (the panel children,
`tools/public-paths.ts` and `tools/mod-types-hash.ts`), with T060's tests for their new code. It mutates every file
`stryker.config.json` selects, one job each. T025 writes the run's lines and gives each survivor a disposition.

- date: pending
- dispatch: `gh workflow run mutate.yml --repo nuenenjs/nuenen --ref gsd-path/M001 -f ref=<T060's landing commit> -f
  files="<the shard list below>" -f configuration=node`
- config: `stryker.config.json`, Nx configuration: none (`tooling:mutate`)
- versions: StrykerJS 10.1.1, `@layzee/stryker-node-test-runner` 0.0.0 from lz-node-test at a78a56c (vendored)
- run: pending
- commit: pending
- result: pending
- longest job: pending
- shards: 20, the files `stryker.config.json` selects at T060's landing, as `node tools/mutate-shards.ts` lists them
  for `tooling`: `.claude/hooks/hook-input.ts`, `.claude/hooks/oracle-guard.ts`, `.claude/hooks/oracle-hand-back.ts`,
  `.claude/mods/oracle-guard/hooks/decide.ts`, `.claude/mods/oracle-guard/hooks/paths.ts`,
  `.claude/mods/oracle-scrub/hooks/scrub.ts`, `.commandcode/mods/oracle/decide.ts`, `.commandcode/mods/oracle/scrub.ts`,
  `tools/check-replay.ts`, `tools/cmdc-panel-child.ts`, `tools/local-paths.ts`, `tools/mod-types-hash.ts`,
  `tools/mutate-shards.ts`, `tools/nx-native-cache.ts`, `tools/opencode-panel-child.ts`, `tools/panel-file.ts`,
  `tools/public-paths.ts`, `tools/source-overlap.ts`, `tools/store-check.ts`, `tools/temp-dir.ts`
- score: pending
- killed, survived, timed out, no coverage: pending
- survivors: pending
