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

export function obligations(
  statement: Statement,
  post: Predicate,
  correctness: Correctness,
  precondition: Predicate = { kind: 'bool-lit', value: true },
): readonly Obligation[] {
  const out: Obligation[] = [];

  collect(statement, post, correctness, precondition, [], out);

  return out;
}

function collect(
  statement: Statement,
  post: Predicate,
  correctness: Correctness,
  precondition: Predicate,
  path: readonly number[],
  out: Obligation[],
): void {
  switch (statement.kind) {
    case 'skip':
    case 'abort':
    case 'assign':
      return;
    case 'seq':
      collect(
        statement.first,
        post,
        correctness,
        precondition,
        [...path, 0],
        out,
      );
      collect(
        statement.second,
        post,
        correctness,
        precondition,
        [...path, 1],
        out,
      );
      return;
    case 'if':
      statement.branches.forEach((branch, index) => {
        collect(
          branch.body,
          post,
          correctness,
          precondition,
          [...path, index],
          out,
        );
      });
      return;
    case 'do':
      collectLoop(statement, post, correctness, precondition, path, out);
  }
}

function collectLoop(
  loop: DoStatement,
  post: Predicate,
  correctness: Correctness,
  precondition: Predicate,
  path: readonly number[],
  out: Obligation[],
): void {
  const { branches, invariant, bound } = loop;
  const base = id(path);
  const noGuard = not(disjunction(branches.map((branch) => branch.guard)));

  out.push({
    id: `${base}.init`,
    origin: { kind: 'loop-invariant-init' },
    // The precondition implies the invariant; emitting the bare invariant would make `init` a claim about states the
    // caller never promised to be in, and refute a correct loop.
    formula: implies(precondition, invariant),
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
    // A nested loop's own `init` is implied by the outer invariant, which is what holds where it is reached.
    collect(
      branch.body,
      post,
      correctness,
      invariant,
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
