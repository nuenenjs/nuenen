---
name: oracle-draft-gate
description: Gate a drafted document or code comment against the sealed source before committing it. Runs the overlap check and the oracle-reviewer agent until the draft passes. Use before committing prose that states what a source says, or code whose comments or docs credit a source.
---

# Gate a draft against the source

## When this applies

Any tracked file that makes a claim about a stored work, or that was written from an oracle answer:

- a package README, API doc or reference page;
- a skill, an agent definition or an instruction file;
- a code comment or doc that credits a source;
- a glossary entry or an ADR that names a source's position.

Not for code that makes no claim about a source. Run `/oracle-consult` first if the draft has no answer behind
it yet.

## The gate is mechanical

Two checks, in this order. Both are commands with an exit code. Your own reading of the draft is not a third
check and does not replace either one.

### 1. Overlap check

```bash
node tools/source-overlap.ts <file>
```

- Exit **0** with `[OK]` — no run of eight or more words shared with the store. Continue.
- Exit **1** — overlap found. The output gives word positions, run length and entry name. Rewrite every listed
  passage in your own words, then run it again.
- Exit **2** — bad usage or an unreadable file. Fix the invocation; this is not a pass.

Run it on the finished draft, never on candidate sentences, and never with `--min-words` below 6.

### 2. Fidelity review

Dispatch the `oracle-reviewer` agent with:

- the draft path or paths;
- **one** entry's index path;
- optionally, which of the draft's claims this call owns. Leave it out to cover every claim about that entry.

It returns raw JSON, one object per draft. Parse it yourself. Do not trust a summary of it.

Read these fields in order:

| Field                 | Meaning                                  | Act on                                                                        |
| --------------------- | ---------------------------------------- | ----------------------------------------------------------------------------- |
| `verdict`             | `pass` \| `revise` \| `blocked` \| error | `pass` ends the gate                                                          |
| `directives`          | one fix per material finding             | apply every one, then re-run                                                  |
| `axes`                | per-claim-axis score                     | any `partial` or `wrong` must be resolved by a directive                      |
| `alignment`           | each claim's status                      | `drifted`, `unsupported`, `contradicted`, `undeclared-divergence` are defects |
| `unattributed`        | borrowed content                         | `needs-attribution` must be credited or dropped                               |
| `too_close_to_source` | shared expression                        | `true` means rewrite, whatever the verdict says                               |
| `ambiguities`         | the reviewer's own doubt                 | narrow the scope and re-run, or report the gap                                |

`blocked` means it could not judge — usually a wrong entry, a topic mismatch, or every claim out of scope. Fix the
input and re-run; do not treat it as a pass, and do not argue with it.

### 3. Loop

Repeat 1 and 2 until `verdict` is `pass` and `too_close_to_source` is `false`. Cap the loop at four rounds. A
draft still failing after four is a draft whose premise is wrong: stop, report what keeps failing, and ask rather
than softening the claim to make the gate pass.

## What a pass does not mean

- **It does not mean the draft is complete.** Omission is not a defect and is never scored.
- **It does not license new claims.** A claim added after the pass needs the gate again.
- **It does not cover works outside the store.** A claim about a work no entry holds is outside its remit; the
  reviewer will defer it. Do not read a deferral as approval.

## Never

- Never rewrite a draft to hide a defect. Fix the claim, the credit or the wording.
- Never edit the reviewer's prompt to widen what passes.
- Never commit a draft whose last gate run found a defect, and never report a pass you did not run.
- Never let a file name, a path or a quoted line from the store reach a tracked file.

## Report

When the gate passes, state in your reply: which entry was checked, the overlap result, the reviewer's verdict,
and the number of rounds. That is the evidence a later reader needs to trust the file.
