import type {
  BoolExpr,
  IntExpr,
  Predicate,
  Sort,
} from '../../calculus/src/index.ts';
import { freeVariables } from '../../calculus/src/index.ts';

/**
 * A predicate this emitter cannot express, named rather than silently mangled.
 *
 * Two codes, because two things can stop an emission: a quantifier whose binders live outside the emitted fragment, and
 * a term outside the linear fragment. A `division` member was declared here and never emitted — the calculus has no
 * division operator — and because `refusalOf` maps anything it does not recognise to `unboundedQuantifier`, that member
 * would have reported a wrong cause had it ever fired. Division arrives with the number model, and this type grows then.
 */
export interface EmissionRefusal {
  readonly kind: 'emissionRefusal';
  readonly code: 'quantifier' | 'nonlinearTerm';
  readonly reason: string;
}

/**
 * The satisfying assignment a solver reports, or the proof that none exists.
 *
 * `unsat` is a proof: the NEGATION had no model, so the assertion holds. `sat` is a counterexample. `unknown` is a
 * spent budget — a timeout — and never a pass, which is the distinction this whole package exists to preserve.
 */
export type SolverVerdict =
  | { readonly kind: 'unsat' }
  | {
      readonly kind: 'sat';
      readonly model: Readonly<Record<string, bigint | boolean>>;
    }
  | { readonly kind: 'unknown'; readonly reason: string }
  | EmissionRefusal;

export interface Solver {
  readonly name: string;
  /** Answers whether the assertion's NEGATION is satisfiable. That is the convention an SMT solver is asked in. */
  solve(assertion: string): Promise<SolverVerdict>;
}

const declarations = (expr: Predicate): readonly string[] => {
  const sorts = sortOf(expr);

  return [...freeVariables(expr)]
    .sort((left, right) => (left < right ? -1 : left > right ? 1 : 0))
    .map((name) => `(declare-const ${name} ${sorts.get(name) ?? 'Int'})`);
};

/**
 * SMT-LIB 2 text for a predicate, refused rather than approximated where the fragment ends.
 *
 * A quantifier is refused because its binder domain is not declared here, and emitting a guessed sort would produce a
 * solver answer about a different formula. Division and a product of two variables leave the decidable fragment, and a
 * solver asked for them may answer `unknown` forever — better to say so before the round trip.
 */
export function emit(predicate: Predicate): string | EmissionRefusal {
  const refusal = firstUnsupported(predicate);

  if (refusal !== undefined) {
    return refusal;
  }

  return [
    '(set-logic QF_LIA)',
    ...declarations(predicate),
    '(assert',
    `  ${render(predicate)}`,
    ')',
    '(check-sat)',
  ].join('\n');
}

/**
 * The script that asks whether an assertion has a COUNTEREXAMPLE, which is what a checker wants: assert its negation
 * and look for a model.
 */
export function emitCounterexampleQuery(
  assertion: Predicate,
): string | EmissionRefusal {
  const refusal = firstUnsupported(assertion);

  if (refusal !== undefined) {
    return refusal;
  }

  return [
    '(set-logic QF_LIA)',
    ...declarations(assertion),
    '(assert',
    `  (not ${render(assertion)})`,
    ')',
    '(check-sat)',
    '(get-model)',
  ].join('\n');
}

function firstUnsupported(expr: Predicate): EmissionRefusal | undefined {
  const walk = (node: BoolExpr | IntExpr): EmissionRefusal | undefined => {
    switch (node.kind) {
      case 'forall':
      case 'exists':
        return {
          kind: 'emissionRefusal',
          code: 'quantifier',
          reason:
            'a quantifier has no declared binder domain, and a guessed one would answer a different formula',
        };
      case 'int-mul':
        return {
          kind: 'emissionRefusal',
          code: 'nonlinearTerm',
          reason:
            'a product of two variables is outside the linear fragment this emitter declares',
        };
      case 'bool-lit':
      case 'bool-var':
      case 'int-lit':
      case 'int-var':
        return undefined;
      case 'not':
        return walk(node.expr);
      case 'int-neg':
        return walk(node.expr);
      case 'and':
      case 'or':
      case 'implies':
      case 'eq':
      case 'lt':
      case 'le':
      case 'int-add':
      case 'int-sub':
        return walk(node.left) ?? walk(node.right);
    }
  };

  return walk(expr);
}

function render(expr: BoolExpr | IntExpr): string {
  switch (expr.kind) {
    case 'bool-lit':
      return expr.value ? 'true' : 'false';
    case 'bool-var':
      return expr.name;
    case 'int-lit':
      return expr.value < 0n
        ? `(- ${String(-expr.value)})`
        : String(expr.value);
    case 'int-var':
      return expr.name;
    case 'not':
      return `(not ${render(expr.expr)})`;
    case 'int-neg':
      return `(- ${render(expr.expr)})`;
    case 'and':
      return `(and ${render(expr.left)} ${render(expr.right)})`;
    case 'or':
      return `(or ${render(expr.left)} ${render(expr.right)})`;
    case 'implies':
      return `(=> ${render(expr.left)} ${render(expr.right)})`;
    case 'eq':
      return `(= ${render(expr.left)} ${render(expr.right)})`;
    case 'lt':
      return `(< ${render(expr.left)} ${render(expr.right)})`;
    case 'le':
      return `(<= ${render(expr.left)} ${render(expr.right)})`;
    case 'int-add':
      return `(+ ${render(expr.left)} ${render(expr.right)})`;
    case 'int-sub':
      return `(- ${render(expr.left)} ${render(expr.right)})`;
    case 'int-mul':
      return `(* ${render(expr.left)} ${render(expr.right)})`;
    case 'forall':
      return `(forall (${expr.binders.map((binder) => `(${binder.name} ${sorter(binder.sort)})`).join(' ')}) ${render(expr.body)})`;
    case 'exists':
      return `(exists (${expr.binders.map((binder) => `(${binder.name} ${sorter(binder.sort)})`).join(' ')}) ${render(expr.body)})`;
  }
}

function sorter(sort: Sort): string {
  return sort === 'Bool' ? 'Bool' : 'Int';
}

/** The sort of each free variable, so a declaration matches how the formula reads it. */
function sortOf(expr: Predicate): ReadonlyMap<string, Sort> {
  const sorts = new Map<string, Sort>();

  const walk = (node: BoolExpr | IntExpr): void => {
    switch (node.kind) {
      case 'bool-lit':
      case 'int-lit':
        return;
      case 'bool-var':
        sorts.set(node.name, 'Bool');
        return;
      case 'int-var':
        sorts.set(node.name, 'Int');
        return;
      case 'not':
        walk(node.expr);
        return;
      case 'int-neg':
        walk(node.expr);
        return;
      case 'and':
      case 'or':
      case 'implies':
      case 'eq':
      case 'lt':
      case 'le':
      case 'int-add':
      case 'int-sub':
      case 'int-mul':
        walk(node.left);
        walk(node.right);
        return;
      case 'forall':
      case 'exists':
        walk(node.body);
    }
  };

  walk(expr);

  return sorts;
}
