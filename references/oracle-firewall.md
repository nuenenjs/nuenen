# Oracle firewall: detail

`AGENTS.md` holds the rule and the permitted routes. This file holds what you need when you consult an oracle, write
from its answer, or change the enforcement.

Ported on 2026-11-21 from the `lz-oop` repository, which adapted it from the firewalls in `angular-clean-architecture`
and `lz-engineering-claude-plugins`. Measurements below marked "in lz-oop" were taken there with the same code.

## Consulting an oracle

- **One entry per call.** A question across two entries is two calls; merge the answers yourself and keep each claim
  tied to the entry that made it.
- **Hand over the index path as a string.** You never open it.
- **Ask for the specific thing.** "Which manuscripts derive a loop from its invariant, and what does each add?" beats
  "summarize the manuscripts".
- **Ask for the scope of a negative.** An oracle reads rather than searches, so "the source never says X" is only as
  good as the parts it read. Its footer says which parts those were; carry that scope into anything you write.
- **Treat every noun as possibly the oracle's own.** The oracle marks words the source does not use. Keep that mark
  when you write the claim down, or you attribute your own vocabulary to the source.
- **Re-ask rather than restate.** When a claim matters, run the oracle again instead of paraphrasing an earlier answer
  or a summary of one.

## Writing from an answer

- The oracle's answer is already in its own words, but your prose or code built from it is new text that nothing has
  checked yet. Run `node tools/source-overlap.ts <file>` on it before you commit.
- Run the tool on a finished draft only. Feeding it candidate sentences to see which ones match turns it into a probe
  that reconstructs the source one bit at a time.
- A claim credited to a source needs an oracle answer behind it. A design the project adds is the project's: say so,
  and gate the draft with `oracle-reviewer`, which accepts a declared adaptation and flags an undeclared one.
- Sources use different notations and were written decades apart. Say which source and which notation you mean, and
  do not present one work's position as another's.

## Names are allowed; expression is not

Free to write: the names of concepts, calculi, laws, theorems, methods, techniques and notations, and the titles of
works. Withheld: prose, the wording of definitions and rules, headings beyond the bare name, example programs and their
identifiers, derivations and proofs as the source writes them, figure captions, memorable lines and anecdotes.

A formal law or semantic rule may be stated in this repository's own notation and words, as "What you write" in
`AGENTS.md` records.

## The overlap check

`tools/source-overlap.ts` reports runs of words shared with every prose and code file in the store (`.md`, `.txt`,
`.js`, `.mjs`, `.cjs`, `.ts`, `.jsx`, `.tsx`, `.rb`, `.html`, `.htm`, `.tex`), as word positions, a length and an entry name. It leaves out the
store's own `README.md` and each entry's `index.md` (files of those names deeper in an entry count), `.git` and
`node_modules` folders, and any file holding a NUL byte. It never prints text, which is why the guard lets any agent
run it.

- Threshold 8 words for a draft (default), 6 for an oracle's hand-back. Ordinary technical English collides by chance
  at four or five words, so lower thresholds buy noise. Six is also a floor: below it, hit positions start to work as a
  probe. The tool refuses a `--min-words` under 6, `loadCorpus` throws on one, and the guard denies such a run before
  it starts.
- `permittedPhrases` in the tool masks titles and author names. Add a work's title and its authors' names there when
  you admit it.
- `titledEntries` lists the collections: entries whose index lists one work per row. The titles in a collection's
  index are masked too: the cells of the column whose header is `Title` or `Talk` (the first column when no header
  says so), with two or more words and at least one letter, never a header row. A book's index is never read for
  titles, because its chapter headings are expression. `tools/store-check.ts` names a collection's files in its
  report, and a code clone's when it is added to `namedEntries` there; for every other entry it prints counts alone.
  Both sets started empty. `permittedPhrases` now holds 70 phrases, among them every admitted work's title and its
  authors' names, and `titledEntries` holds the EWD collection, `dijkstra-ewd-manuscripts`; `namedEntries` in
  `tools/store-check.ts` starts from `titledEntries`.
- `--corpus <folder>` compares against an open source outside the store instead, so a check against both is two runs.
  The tool refuses a folder that is the store or lies inside it, and a folder that is missing or holds no text files,
  so a typo never reads as a clean result. The `overlap` target checks only the store.
- A folder given in place of a file checks every text file below it. The tool refuses a draft folder that is the
  store, lies inside it or holds it, directly, through a junction or symlink, or by a short 8.3 name, since expanding
  it would print the names of the store's files. It does not follow a link inside a draft folder, so a linked file
  there goes unchecked.
- It catches verbatim overlap only. A close paraphrase passes it; that judgement stays with you and with
  `oracle-reviewer`.
- A script that imports it learns no more than the command prints. The `Corpus` value that `loadCorpus` returns keeps the store's
  words inside the module, and neither this tool nor `tools/store-check.ts` exports the store path.

## Enforcement and its gaps

| Layer                                                                                                                                                                                                                         | Catches                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Misses                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `oracle-guard.ts`, a command hook with the same decision (`.claude/mods/oracle-guard/hooks/decide.ts`); `.claude/settings.json` does not run it, and a session without the mod engine needs it added as a `*` PreToolUse hook | Any tool call whose path fields, or whose shell command (Bash, PowerShell, Monitor), name `.oracle`; for every other tool, any string anywhere in its input (nested objects and arrays, keys included), except the message tools `Agent`, `SendMessage`, `SubagentHandback`, `TaskCreate`, `TaskUpdate`, `Skill`, `ScheduleWakeup`, `CronCreate`, `PushNotification`, `SendFeedback`, `TodoWrite` and `ExitPlanMode`, whose free text carries an index path on the permitted route or only records the driver's own plan; a path or command naming an oracle agent's transcript (`subagents/agent-<id>.jsonl`, owner read from the `agent-<id>.meta.json` beside it, denied when unreadable); a Glob or Grep aimed at a `subagents` folder under `.claude/projects`; a Write, Edit, MultiEdit or NotebookEdit by `oracle-curator` whose target does not resolve below this project's `.oracle/` folder | A path built at run time (a glob like `.ora*`, a variable); anything in a message tool's input; the text a Write or Edit carries (only its path is judged); an edit to `tools/source-overlap.ts` or `tools/store-check.ts` that makes it print store text, since the store tools exception trusts those files; the curator's shell, which stays unrestricted and can copy store text anywhere (`oracle-curator.md` forbids it as a rule); a recursive listing from the root that never names the store; a recursive Glob or Grep from the project or session folder above `subagents` |
| `oracle-hand-back.ts`, PreToolUse on `SubagentHandback` and SubagentStop                                                                                                                                                      | An oracle, reviewer or curator report with a 6+ word verbatim run, on either delivery path                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Close paraphrase; a run under 6 words; a report delivered by last message when the check itself fails on a stop Claude Code marks `stop_hook_active` (the hook then lets the stop through with a warning, so it cannot hold an agent forever); look-alike letters from another script inside a word (text is NFKC-normalized, which folds fullwidth letters and ligatures but not those)                                                                                                                                                                                              |
| `oracle-scrub` mod, `tool.call`                                                                                                                                                                                               | Store paths in Glob and Grep results, and in shell output, when the call did not aim at the store; shell output is withheld whole when it names a store path                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Shell output that carries file text with no store path in it; `tree` output, which names files without their folder path; the lines a Monitor command streams after the call returns; sessions where the mod engine is off or the plugin is not enabled                                                                                                                                                                                                                                                                                                                               |
| `oracle-guard` mod, `tool.call` (same `decide.ts`)                                                                                                                                                                            | The calls `oracle-guard.ts` denies, in the main loop and in every subagent's, with no Node.js process per call                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | Everything `oracle-guard.ts` misses; sessions where the mod engine is off or `oracle-guard@nuenen-dev` is not enabled, where nothing denies; a hooks module that fails to load; a call from an agent id the engine's agent list does not name, which it decides as a non-oracle agent's                                                                                                                                                                                                                                                                                               |

The guard lets `node tools/source-overlap.ts` and `node tools/store-check.ts` name the store, as a single command, only
when the shell's working directory is the project directory: the tool paths are relative, and from any other folder
they would run whatever script sits there under that name.

The mods run only where the plugins are enabled (`.claude/settings.json` enables both for this project) and the Claude
Code build has the mod engine. In lz-oop, the Glob tool run from the repository root listed files inside the
git-ignored store, which is the gap the scrub mod closes, and the guard mod decided a Read in a median of 36 ms against
1162 ms for the command hook.

A subagent delivers its report either through the `SubagentHandback` tool or through its last message; the hand-back
hook covers both, because in lz-oop the first live oracle answer carried a 6-word run past a hook that watched only
one. An oracle agent's transcript holds every store file it read, which is why the guard denies those transcripts to
every agent, the curator included.

The guard identifies the oracle agents by `agent_type`. A subagent type named `oracle`, `oracle-reviewer` or
`oracle-curator` from any source passes it, so define no other agent with those names.

## Changing the firewall

- Change the guard's decision in `.claude/mods/oracle-guard/hooks/decide.ts` only: the hook and the guard mod both
  import it, and a hooks module can import nothing outside its plugin folder.
- Change the store pattern in both `decide.ts` and the scrub mod's `hooks/scrub.ts`; a test fails until they agree.
- Run `npm run check`, which also runs `claude plugin test` on both mods, after any change to a hook, a mod, or a tool.
- Leave `oracle-guard.ts`, `decide.ts` and `paths.ts` runnable after every single edit. The guard denies a call when it
  throws, so an edit that leaves a name undefined denies every later call, the fixing edit included. Recover with
  `git stash push -- <file>`, run by Lars with `!`.
