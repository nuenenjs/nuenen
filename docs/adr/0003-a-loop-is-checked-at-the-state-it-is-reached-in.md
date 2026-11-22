# A loop's init obligation is `pre ⇒ wp(S1, I)`, not `pre ⇒ I`

A loop is checked against the state it is _reached in_, which is not the state the program starts in. The `init`
obligation is therefore stated about the entry state: the precondition must establish the invariant after whatever
preceded the loop has run.

```text
pre  ⇒  wp(S1, I)          where S1 is the statement the loop follows
```

At the top level `S1` is `skip`, so `wp(skip, I)` is `I` and the rule reduces to `pre ⇒ I`, which is the familiar form.
The general case is what the rule is for.

## Consequences

**A setup-then-loop program is no longer refuted.** Measured: with the obligation stated as `pre ⇒ I`, a program that
assigns `x := 2` and then runs `do x < 2 -> skip od` with invariant `x = 2` was refuted, because the precondition did
not imply the invariant at the program's start. The program is correct; the obligation was asked about the wrong state.
The same defect in the other direction is worse — a wrong program and a right one received identical verdicts, so the
check could not tell them apart.

**Nesting composes the same way.** A loop inside a loop is checked against the outer invariant, which is what holds
where the inner loop is reached. `obligations` refuses a loop that follows a loop rather than composing `wp` through a
repetition it will not compute, and that refusal is the honest form of the same principle.

## Considered options

**State the obligation as `pre ⇒ I` at every level.** What the first implementation did. It is correct only when the
loop is the whole program, which is the case a test suite is most likely to cover, so the error survived the tests it
had.

**Ask the caller to supply the entry condition explicitly.** Shifts the mistake to the caller: a caller who supplies
the precondition as the entry condition reproduces the defect, and one who supplies the right value is doing the
`wp` calculation by hand.

**Compute `wp` through the preceding statement only when it is an assignment.** A restriction that hides the general
rule behind a common case, and leaves a sequence of two assignments to be handled by a special path that can itself be
wrong.
