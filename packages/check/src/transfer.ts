import type {
  Correctness,
  Declarations,
  Expression,
  GuardedCommand,
  ObligationName,
  Program,
  Statement,
  VariableType,
} from '@nuenen/calculus';
import type { DomainEntry } from './domain.ts';
import {
  premisesWith,
  provedPremises,
  refusalReasons,
  rewrites,
  rewriteStatements,
  type CheckOptions,
  type ObligationResult,
  type Premise,
  type State,
} from './results.ts';

// What a Worker needs to decide its share: the options a structured clone can carry, so never loadSolver.
export type WorkerRequest = {
  readonly program: Program;
  readonly options: Omit<CheckOptions, 'loadSolver' | 'workers'>;
  readonly positions: readonly number[];
};

// What a Worker answers a request with: the results at the request's positions, in their order, or why it could not.
export type WorkerReply =
  | { readonly results: readonly ObligationResult[] }
  | { readonly failure: string };

// A structured clone drops the freezing and the static types; these rebuild both from what arrived, and throw on
// anything a program value, the options or a result cannot hold.

export function requestFrom(value: unknown): WorkerRequest {
  const options = field(value, 'options');
  const correctness = field(options, 'correctness');
  const domain = field(options, 'domain');
  const samples = field(options, 'samples');
  const seed = field(options, 'seed');
  const budgetMs = field(options, 'budgetMs');

  return {
    program: programFrom(field(value, 'program')),
    options: {
      ...(correctness === undefined
        ? {}
        : { correctness: correctnessFrom(correctness) }),
      ...(domain === undefined ? {} : { domain: domainFrom(domain) }),
      ...(samples === undefined ? {} : { samples: numberFrom(samples) }),
      ...(seed === undefined ? {} : { seed: numberFrom(seed) }),
      ...(budgetMs === undefined ? {} : { budgetMs: numberFrom(budgetMs) }),
    },
    positions: arrayFrom(field(value, 'positions')).map(numberFrom),
  };
}

// Each obligation a request asked for, with its result read from the Worker's reply.
export function resultsFrom<T extends { readonly name: ObligationName }>(
  reply: unknown,
  asked: readonly T[],
): readonly (T & { readonly result: ObligationResult })[] {
  const failure = field(reply, 'failure');

  if (typeof failure === 'string') {
    throw new Error(`a Worker could not decide its obligations: ${failure}`);
  }

  const results = field(reply, 'results');

  if (!Array.isArray(results) || results.length !== asked.length) {
    throw new Error('a Worker answered with the wrong number of results');
  }

  return asked.map((each, index) => ({
    ...each,
    result: resultFrom(results[index], each.name),
  }));
}

export function resultFrom(
  value: unknown,
  obligation: ObligationName,
): ObligationResult {
  if (field(value, 'obligation') !== obligation) {
    throw new TypeError(
      `a Worker answered for another obligation than ${obligation}`,
    );
  }

  const kind = field(value, 'kind');

  switch (kind) {
    case 'proved by rule':
    case 'proved by the solver': {
      return {
        kind,
        obligation,
        premises: premisesFrom(field(value, 'premises')),
      };
    }
    case 'proved over a domain': {
      return {
        kind,
        obligation,
        premises: premisesFrom(field(value, 'premises')),
        domain: domainFrom(field(value, 'domain')),
      };
    }
    case 'refuted': {
      const after = field(value, 'after');
      const variantBefore = field(value, 'variantBefore');
      const variantAfter = field(value, 'variantAfter');

      return {
        kind,
        obligation,
        counterexample: stateFrom(field(value, 'counterexample')),
        ...(after === undefined ? {} : { after: stateFrom(after) }),
        ...(variantBefore === undefined
          ? {}
          : { variantBefore: bigintFrom(variantBefore) }),
        ...(variantAfter === undefined
          ? {}
          : { variantAfter: bigintFrom(variantAfter) }),
      };
    }
    case 'checked by sampling': {
      return {
        kind,
        obligation,
        samples: numberFrom(field(value, 'samples')),
        seed: numberFrom(field(value, 'seed')),
      };
    }
    case 'unknown': {
      return {
        kind,
        obligation,
        budgetMs: numberFrom(field(value, 'budgetMs')),
        reason: stringFrom(field(value, 'reason')),
      };
    }
    case 'refused': {
      const reason = field(value, 'reason');
      const declared = refusalReasons.find((each) => each === reason);

      if (declared === undefined) {
        throw new TypeError(
          `a Worker gave the undeclared refusal ${String(reason)}`,
        );
      }

      return { kind, obligation, reason: declared };
    }
    default: {
      throw new TypeError(`a Worker gave the unknown result ${String(kind)}`);
    }
  }
}

function programFrom(value: unknown): Program {
  return Object.freeze({
    variables: Object.freeze(
      recordFrom(field(value, 'variables'), variableTypeFrom),
    ),
    precondition: expressionFrom(field(value, 'precondition')),
    body: statementFrom(field(value, 'body')),
    postcondition: expressionFrom(field(value, 'postcondition')),
  });
}

const binaryKinds = [
  'add',
  'subtract',
  'multiply',
  'equal',
  'notEqual',
  'less',
  'atMost',
  'greater',
  'atLeast',
  'and',
  'or',
  'implies',
  'cand',
  'cor',
  'div',
  'mod',
  'quot',
  'rem',
  'exactDivide',
] as const;

function expressionFrom(value: unknown): Expression {
  const kind = field(value, 'kind');
  const binary = binaryKinds.find((each) => each === kind);

  if (binary !== undefined) {
    return Object.freeze<Expression>({
      kind: binary,
      left: expressionFrom(field(value, 'left')),
      right: expressionFrom(field(value, 'right')),
    });
  }

  switch (kind) {
    case 'variable':
    case 'constant':
    case 'entry': {
      return Object.freeze({ kind, name: stringFrom(field(value, 'name')) });
    }
    case 'integer': {
      return Object.freeze({ kind, value: bigintFrom(field(value, 'value')) });
    }
    case 'boolean': {
      return Object.freeze({ kind, value: booleanFrom(field(value, 'value')) });
    }
    case 'negate':
    case 'not': {
      return Object.freeze({
        kind,
        operand: expressionFrom(field(value, 'operand')),
      });
    }
    case 'forall':
    case 'exists': {
      return Object.freeze({
        kind,
        dummy: stringFrom(field(value, 'dummy')),
        range: expressionFrom(field(value, 'range')),
        term: expressionFrom(field(value, 'term')),
      });
    }
    default: {
      throw new TypeError(`not an expression: ${String(kind)}`);
    }
  }
}

function statementFrom(value: unknown): Statement {
  const kind = field(value, 'kind');

  switch (kind) {
    case 'skip':
    case 'abort': {
      return Object.freeze({ kind });
    }
    case 'assign': {
      return Object.freeze({
        kind,
        assignments: Object.freeze(
          arrayFrom(field(value, 'assignments')).map((pair) => {
            const [target, assigned] = arrayFrom(pair);

            return Object.freeze([
              stringFrom(target),
              expressionFrom(assigned),
            ] as const);
          }),
        ),
      });
    }
    case 'compose': {
      return Object.freeze({
        kind,
        statements: Object.freeze(
          arrayFrom(field(value, 'statements')).map(statementFrom),
        ),
      });
    }
    case 'alternative': {
      return Object.freeze({
        kind,
        commands: commandsFrom(field(value, 'commands')),
      });
    }
    case 'repetition': {
      return Object.freeze({
        kind,
        commands: commandsFrom(field(value, 'commands')),
        invariant: expressionFrom(field(value, 'invariant')),
        variant: expressionFrom(field(value, 'variant')),
      });
    }
    case 'local': {
      return Object.freeze({
        kind,
        declarations: declarationsFrom(field(value, 'declarations')),
        body: statementFrom(field(value, 'body')),
      });
    }
    case 'assertion': {
      return Object.freeze({
        kind,
        predicate: expressionFrom(field(value, 'predicate')),
      });
    }
    case 'specification': {
      return Object.freeze({
        kind,
        frame: Object.freeze(arrayFrom(field(value, 'frame')).map(stringFrom)),
        precondition: expressionFrom(field(value, 'precondition')),
        postcondition: expressionFrom(field(value, 'postcondition')),
      });
    }
    default: {
      throw new TypeError(`not a statement: ${String(kind)}`);
    }
  }
}

function commandsFrom(value: unknown): readonly GuardedCommand[] {
  return Object.freeze(
    arrayFrom(value).map((command) =>
      Object.freeze({
        guard: expressionFrom(field(command, 'guard')),
        body: statementFrom(field(command, 'body')),
      }),
    ),
  );
}

function declarationsFrom(value: unknown): Declarations {
  return Object.freeze(
    recordFrom(value, (declaration) => ({
      type: variableTypeFrom(field(declaration, 'type')),
      value: expressionFrom(field(declaration, 'value')),
    })),
  );
}

function variableTypeFrom(value: unknown): VariableType {
  if (value === 'integer' || value === 'boolean') {
    return value;
  }

  if (field(value, 'kind') !== 'subrange') {
    throw new TypeError(`not a variable type: ${String(value)}`);
  }

  return Object.freeze({
    kind: 'subrange',
    min: bigintFrom(field(value, 'min')),
    max: bigintFrom(field(value, 'max')),
  });
}

function domainFrom(value: unknown): Readonly<Record<string, DomainEntry>> {
  return recordFrom(value, (entry) =>
    entry === 'boolean'
      ? entry
      : {
          min: bigintFrom(field(entry, 'min')),
          max: bigintFrom(field(entry, 'max')),
        },
  );
}

// The premises of a proof: the two every proof has, then the rewrites, each a declared one in its numbered place.
function premisesFrom(value: unknown): readonly [Premise, ...Premise[]] {
  const arrived = arrayFrom(value);
  const premises = premisesWith(
    arrived.slice(provedPremises.length).map((premise) => {
      const statement = field(premise, 'statement');
      const rewrite = rewrites.find(
        (each) => rewriteStatements[each] === statement,
      );

      if (rewrite === undefined) {
        throw new TypeError(`not a premise: ${String(statement)}`);
      }

      return rewrite;
    }),
  );

  premises.forEach(({ number, statement }, index) => {
    const premise = arrived[index];

    if (
      field(premise, 'number') !== number ||
      field(premise, 'statement') !== statement
    ) {
      throw new TypeError(`not premise ${String(number)}`);
    }
  });

  return premises;
}

function correctnessFrom(value: unknown): Correctness {
  if (value === 'total' || value === 'partial') {
    return value;
  }

  throw new TypeError(`not a correctness: ${String(value)}`);
}

function stateFrom(value: unknown): State {
  return recordFrom(value, (each) =>
    typeof each === 'boolean' ? each : bigintFrom(each),
  );
}

function field(value: unknown, key: string): unknown {
  return typeof value === 'object' &&
    value !== null &&
    Object.hasOwn(value, key)
    ? Reflect.get(value, key)
    : undefined;
}

function recordFrom<T>(
  value: unknown,
  valueFrom: (each: unknown) => T,
): Readonly<Record<string, T>> {
  if (typeof value !== 'object' || value === null) {
    throw new TypeError(`not a record: ${String(value)}`);
  }

  return Object.fromEntries(
    Object.keys(value).map((key) => [key, valueFrom(field(value, key))]),
  );
}

function arrayFrom(value: unknown): readonly unknown[] {
  if (!Array.isArray(value)) {
    throw new TypeError(`not an array: ${String(value)}`);
  }

  return value;
}

function stringFrom(value: unknown): string {
  if (typeof value !== 'string') {
    throw new TypeError(`not a string: ${String(value)}`);
  }

  return value;
}

function numberFrom(value: unknown): number {
  if (typeof value !== 'number') {
    throw new TypeError(`not a number: ${String(value)}`);
  }

  return value;
}

function bigintFrom(value: unknown): bigint {
  if (typeof value !== 'bigint') {
    throw new TypeError(`not a bigint: ${String(value)}`);
  }

  return value;
}

function booleanFrom(value: unknown): boolean {
  if (typeof value !== 'boolean') {
    throw new TypeError(`not a boolean: ${String(value)}`);
  }

  return value;
}
