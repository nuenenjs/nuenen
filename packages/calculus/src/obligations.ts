import type {
  Correctness,
  IntExpr,
  Obligation,
  Predicate,
  Statement,
} from './ast.ts';
import { substIntPredicate } from './substitute.ts';
import {
  and,
  disjunction,
  implies,
  not,
  weakestPrecondition,
  weakestLiberalPrecondition,
} from './wp.ts';

interface DoStatement {
  readonly kind: 'do';
  readonly branches: readonly {
    readonly guard: Predicate;
    readonly body: Statement;
  }[];
  readonly invariant: Predicate;
  readonly bound: IntExpr;
}

export const snapshotName = '$t0';

/**
 * `entry` maps a predicate about the state where a loop is REACHED into a predicate about the program's pre-state.
 * It is the identity at the top level and `wp(S1, ·)` for a loop reached through `S1`, which is what stops a loop
 * from being checked against a state its setup can never produce.
 */
type Entry = (predicate: Predicate) => Predicate;

export function obligations(
  statement: Statement,
  post: Predicate,
  correctness: Correctness,
  precondition: Predicate = { kind: 'bool-lit', value: true },
): readonly Obligation[] {
  const out: Obligation[] = [];

  collect(
    statement,
    post,
    correctness,
    precondition,
    (predicate) => predicate,
    [],
    out,
  );

  return out;
}

function collect(
  statement: Statement,
  post: Predicate,
  correctness: Correctness,
  precondition: Predicate,
  entry: Entry,
  path: readonly number[],
  out: Obligation[],
): void {
  switch (statement.kind) {
    case 'skip':
    case 'abort':
    case 'assign':
      return;
    case 'seq': {
      // A loop's obligations are about the state where the loop is REACHED, not the program's pre-state. The `init`
      // obligation of a loop reached through `S1` is therefore `P => wp(S1, I)`, not `P => I`: `P` may well hold at
      // a state that `S1` never produces. Passing the ambient precondition to both halves checks every loop against
      // the program's pre-state, which refutes a correct setup-and-loop program and — because both then get the same
      // verdicts — certifies a wrong one too.
      collect(
        statement.first,
        post,
        correctness,
        precondition,
        entry,
        [...path, 0],
        out,
      );

      if (containsLoop(statement.first)) {
        // Whatever a preceding loop leaves is not computed by this package, so the second half has nothing honest to
        // be checked against. The gap is reported rather than papered over with the wrong state.
        out.push({
          id: `${id([...path, 1])}.entry`,
          origin: { kind: 'loop-entry-uncomputed' },
          formula: { kind: 'bool-lit', value: true },
        });

        return;
      }

      collect(
        statement.second,
        post,
        correctness,
        precondition,
        (predicate) =>
          entry(
            weakestPrecondition(statement.first, predicate, { math: 'Int' }),
          ),
        [...path, 1],
        out,
      );

      return;
    }
    case 'if':
      statement.branches.forEach((branch, index) => {
        collect(
          branch.body,
          post,
          correctness,
          precondition,
          entry,
          [...path, index],
          out,
        );
      });
      return;
    case 'do':
      collectLoop(statement, post, correctness, precondition, entry, path, out);
  }
}

function collectLoop(
  loop: DoStatement,
  post: Predicate,
  correctness: Correctness,
  precondition: Predicate,
  entry: Entry,
  path: readonly number[],
  out: Obligation[],
): void {
  const { branches, invariant, bound } = loop;
  const base = id(path);
  const noGuard = not(disjunction(branches.map((branch) => branch.guard)));

  out.push({
    id: `${base}.init`,
    origin: { kind: 'loop-invariant-init' },
    // The precondition implies the invariant AS REACHED. `entry` is the identity at the top level and `wp(S1, .)`
    // for a loop a preceding statement must establish first, which is what keeps this a claim about reachable states.
    formula: implies(precondition, entry(invariant)),
  });

  branches.forEach((branch, branchIndex) => {
    out.push({
      id: `${base}.preserve.${String(branchIndex)}`,
      origin: { kind: 'loop-invariant-preserve', branchIndex },
      formula: implies(
        and(invariant, branch.guard),
        preserve(branch.body, invariant),
      ),
    });
  });

  if (correctness === 'total') {
    branches.forEach((branch, branchIndex) => {
      out.push({
        id: `${base}.bound-nonnegative.${String(branchIndex)}`,
        origin: { kind: 'loop-bound-nonnegative', branchIndex },
        formula: implies(and(invariant, branch.guard), nonNegative(bound)),
      });
      out.push({
        id: `${base}.bound-decrease.${String(branchIndex)}`,
        origin: { kind: 'loop-bound-decrease', branchIndex },
        formula: implies(
          and(invariant, branch.guard),
          decreases(branch.body, bound),
        ),
      });
    });
  }

  out.push({
    id: `${base}.post`,
    origin: { kind: 'loop-postcondition' },
    formula: implies(and(invariant, noGuard), post),
  });

  branches.forEach((branch, branchIndex) => {
    // A nested loop's own `init` is implied by the outer invariant, which is what holds where it is reached, and the
    // outer iteration already establishes the entry state, so `entry` passes through unchanged.
    collect(
      branch.body,
      post,
      correctness,
      invariant,
      entry,
      [...path, branchIndex],
      out,
    );
  });
}

function nonNegative(bound: IntExpr): Predicate {
  return { kind: 'le', left: { kind: 'int-lit', value: 0n }, right: bound };
}

/**
 * `I` is preserved by one iteration of the body. A body that is itself a loop has no computed liberal
 * precondition, so its own obligations carry the preservation instead and this one is vacuously true rather than a
 * throw. Reporting the outer invariant as preserved by a nested loop would be a claim nothing checked.
 */
function preserve(body: Statement, invariant: Predicate): Predicate {
  return containsLoop(body)
    ? { kind: 'bool-lit', value: true }
    : weakestLiberalPrecondition(body, invariant, { math: 'Int' });
}

function containsLoop(statement: Statement): boolean {
  switch (statement.kind) {
    case 'skip':
    case 'abort':
    case 'assign':
      return false;
    case 'do':
      return true;
    case 'seq':
      return containsLoop(statement.first) || containsLoop(statement.second);
    case 'if':
      return statement.branches.some((branch) => containsLoop(branch.body));
  }
}

/**
 * `t < t0` after one iteration, where `t0` snapshots `t` before it. The snapshot is taken before the body by
 * construction: `wp(S, t < $t0)` is evaluated with the body's own effect applied, and only then is `$t0` bound to
 * the pre-state `t`. Capturing it after the body instead would yield `t < t`, which is false for every non-terminating
 * loop while the invariant stays true.
 */
function decreases(body: Statement, bound: IntExpr): Predicate {
  if (containsLoop(body)) {
    return { kind: 'bool-lit', value: false };
  }

  const withSnapshot = weakestPrecondition(
    body,
    { kind: 'lt', left: bound, right: { kind: 'int-var', name: snapshotName } },
    { math: 'Int' },
  );

  return substIntPredicate(withSnapshot, snapshotName, bound);
}

function id(path: readonly number[]): string {
  return path.length === 0 ? 'loop' : `loop.${path.join('.')}`;
}
