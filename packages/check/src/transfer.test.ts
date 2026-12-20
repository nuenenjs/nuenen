import {
  abort,
  add,
  alternative,
  and,
  assertion,
  assign,
  atLeast,
  atMost,
  bool,
  cand,
  compose,
  constant,
  cor,
  div,
  entry,
  equal,
  exactDivide,
  exists,
  forall,
  greater,
  guard,
  implies,
  integer,
  less,
  local,
  mod,
  multiply,
  negate,
  not,
  notEqual,
  or,
  quot,
  rem,
  repetition,
  skip,
  specificationStatement,
  subrange,
  subtract,
  variable,
  type Program,
} from '@nuenen/calculus';
import { describe, expect, it } from 'vitest';
import { premisesWith, provedPremises, rewriteStatements } from './results.ts';
import { requestFrom, resultFrom, type WorkerRequest } from './transfer.ts';

const x = variable('x');
const b = variable('b');
const k = variable('k');
const one = integer(1n);
const binaries = [
  add,
  subtract,
  multiply,
  div,
  mod,
  quot,
  rem,
  exactDivide,
  equal,
  notEqual,
  less,
  atMost,
  greater,
  atLeast,
  and,
  or,
  implies,
  cand,
  cor,
];

// Not a program anyone would check: it holds every expression, statement and variable type form once.
const everyForm: Program = {
  variables: { x: 'integer', b: 'boolean', s: subrange(0n, 3n) },
  precondition: binaries
    .map((operator) => operator(x, one))
    .reduce((left, right) => and(left, right), bool(true)),
  body: compose(
    skip(),
    abort(),
    assign(['x', 'b'], [negate(x), not(b)]),
    alternative([guard(b, skip()), guard(not(b), assign(['x'], [one]))]),
    repetition([guard(less(x, one), assign(['x'], [add(x, one)]))], {
      invariant: atMost(x, one),
      variant: subtract(one, x),
    }),
    local(
      {
        t: { type: 'integer', value: add(x, one) },
        u: { type: subrange(1n, 2n), value: one },
      },
      assertion(atLeast(variable('t'), x)),
    ),
    specificationStatement({
      frame: ['x', 'b'],
      precondition: equal(x, constant('X')),
      postcondition: equal(x, entry('x')),
    }),
  ),
  postcondition: and(
    forall('k', less(k, one), atLeast(k, negate(one))),
    exists('k', equal(k, one), equal(constant('X'), k)),
  ),
};

const everyOption = {
  correctness: 'partial',
  domain: { x: { min: -2n, max: 2n }, b: 'boolean' },
  samples: 40,
  seed: 3,
  budgetMs: 500,
} as const;

function requestWith(
  replace: (request: Record<string, unknown>) => void,
): unknown {
  const request: Record<string, unknown> = structuredClone({
    program: everyForm,
    options: {},
    positions: [0],
  });

  replace(request);

  return request;
}

describe('the request a Worker receives', () => {
  it('comes back from a structured clone equal to the request, with every form and every option', () => {
    const request: WorkerRequest = {
      program: everyForm,
      options: everyOption,
      positions: [0, 2, 5],
    };

    expect(requestFrom(structuredClone(request))).toStrictEqual(request);
  });

  it('comes back from a structured clone with no options and no positions', () => {
    const request: WorkerRequest = {
      program: everyForm,
      options: {},
      positions: [],
    };

    expect(requestFrom(structuredClone(request))).toStrictEqual(request);
  });

  it('comes back from a structured clone asking for total correctness', () => {
    const request: WorkerRequest = {
      program: everyForm,
      options: { correctness: 'total' },
      positions: [1],
    };

    expect(requestFrom(structuredClone(request))).toStrictEqual(request);
  });

  it('counts only its own fields, never ones it inherits', () => {
    const inherited: unknown = Object.create(
      structuredClone({ program: everyForm, options: {}, positions: [] }),
    );

    expect(() => requestFrom(inherited)).toThrow(
      new TypeError('not a record: undefined'),
    );
  });

  it('refuses a value that is no request, naming what it found', () => {
    expect(() => requestFrom(null)).toThrow(
      new TypeError('not a record: undefined'),
    );
    expect(() => requestFrom(5)).toThrow(
      new TypeError('not a record: undefined'),
    );
  });

  it.each([
    [
      'variables that are no record',
      (request: Record<string, unknown>) => {
        request['program'] = { ...everyForm, variables: 5 };
      },
      'not a record: 5',
    ],
    [
      'variables that are null',
      (request: Record<string, unknown>) => {
        request['program'] = { ...everyForm, variables: null };
      },
      'not a record: null',
    ],
    [
      'an unknown variable type',
      (request: Record<string, unknown>) => {
        request['program'] = { ...everyForm, variables: { x: 'real' } };
      },
      'not a variable type: real',
    ],
    [
      'an unknown expression',
      (request: Record<string, unknown>) => {
        request['program'] = {
          ...everyForm,
          precondition: { kind: 'power', left: x, right: one },
        };
      },
      'not an expression: power',
    ],
    [
      'an unknown statement',
      (request: Record<string, unknown>) => {
        request['program'] = { ...everyForm, body: { kind: 'jump' } };
      },
      'not a statement: jump',
    ],
    [
      'a name that is no string',
      (request: Record<string, unknown>) => {
        request['program'] = {
          ...everyForm,
          precondition: { kind: 'variable', name: 7 },
        };
      },
      'not a string: 7',
    ],
    [
      'an integer that is no bigint',
      (request: Record<string, unknown>) => {
        request['program'] = {
          ...everyForm,
          precondition: { kind: 'integer', value: 1 },
        };
      },
      'not a bigint: 1',
    ],
    [
      'a truth value that is no boolean',
      (request: Record<string, unknown>) => {
        request['program'] = {
          ...everyForm,
          precondition: { kind: 'boolean', value: 'yes' },
        };
      },
      'not a boolean: yes',
    ],
    [
      'an unknown correctness',
      (request: Record<string, unknown>) => {
        request['options'] = { correctness: 'strong' };
      },
      'not a correctness: strong',
    ],
    [
      'a domain bound that is no bigint',
      (request: Record<string, unknown>) => {
        request['options'] = { domain: { x: { min: 0, max: 2n } } };
      },
      'not a bigint: 0',
    ],
    [
      'a sample count that is no number',
      (request: Record<string, unknown>) => {
        request['options'] = { samples: '40' };
      },
      'not a number: 40',
    ],
    [
      'positions that are no array',
      (request: Record<string, unknown>) => {
        request['positions'] = 3;
      },
      'not an array: 3',
    ],
    [
      'a position that is no number',
      (request: Record<string, unknown>) => {
        request['positions'] = ['0'];
      },
      'not a number: 0',
    ],
  ])('refuses %s, naming what it found', (_, replace, message) => {
    expect(() => requestFrom(requestWith(replace))).toThrow(
      new TypeError(message),
    );
  });
});

describe('the result a Worker answers with', () => {
  it.each([
    ['proved by rule', premisesWith(['rules'])],
    ['proved by the solver', premisesWith(['subrange assumption'])],
  ] as const)('reads %s, with the premises it carries', (kind, premises) => {
    expect(
      resultFrom(
        structuredClone({ kind, obligation: 'postcondition', premises }),
        'postcondition',
      ),
    ).toStrictEqual({ kind, obligation: 'postcondition', premises });
  });

  it('reads proved over a domain, with the premises and the domain it was proved over', () => {
    const domain = { x: { min: -3n, max: 3n }, b: 'boolean' } as const;

    expect(
      resultFrom(
        structuredClone({
          kind: 'proved over a domain',
          obligation: 'postcondition',
          premises: provedPremises,
          domain,
        }),
        'postcondition',
      ),
    ).toStrictEqual({
      kind: 'proved over a domain',
      obligation: 'postcondition',
      premises: provedPremises,
      domain,
    });
  });

  it.each([
    ['no premises', undefined, 'not an array: undefined'],
    [
      'a rewrite premise check never applies',
      [...provedPremises, { number: 3, statement: 'Trust me.' }],
      'not a premise: Trust me.',
    ],
    [
      'a premise out of its numbered place',
      [...provedPremises, { number: 4, statement: rewriteStatements.rules }],
      'not premise 3',
    ],
    ['the first two premises missing', [], 'not premise 1'],
  ])('throws for a proof with %s', (_, premises, message) => {
    expect(() =>
      resultFrom(
        structuredClone({
          kind: 'proved by rule',
          obligation: 'postcondition',
          premises,
        }),
        'postcondition',
      ),
    ).toThrow(new TypeError(message));
  });

  it('reads a refutation with every state and variant value it can carry', () => {
    const refuted = {
      kind: 'refuted',
      obligation: 'step lowers the variant',
      counterexample: { x: 2n, b: true },
      after: { x: 3n, b: false },
      variantBefore: 4n,
      variantAfter: 4n,
    } as const;

    expect(
      resultFrom(structuredClone(refuted), 'step lowers the variant'),
    ).toStrictEqual(refuted);
  });

  it('reads a refutation that carries only its counterexample', () => {
    const refuted = {
      kind: 'refuted',
      obligation: 'postcondition',
      counterexample: { b: false },
    } as const;

    expect(resultFrom(structuredClone(refuted), 'postcondition')).toStrictEqual(
      refuted,
    );
  });

  it.each([
    {
      kind: 'checked by sampling',
      obligation: 'postcondition',
      samples: 40,
      seed: 3,
    },
    {
      kind: 'unknown',
      obligation: 'postcondition',
      budgetMs: 500,
      reason: 'timeout',
    },
    {
      kind: 'refused',
      obligation: 'postcondition',
      reason: 'empty or inverted domain',
    },
  ] as const)('reads $kind', (result) => {
    expect(resultFrom(structuredClone(result), 'postcondition')).toStrictEqual(
      result,
    );
  });

  it.each([
    [
      'an answer for another obligation',
      { kind: 'proved by rule', obligation: 'invariant on entry' },
      'a Worker answered for another obligation than postcondition',
    ],
    [
      'no answer at all',
      null,
      'a Worker answered for another obligation than postcondition',
    ],
    [
      'a refusal it never declared',
      { kind: 'refused', obligation: 'postcondition', reason: 'tired' },
      'a Worker gave the undeclared refusal tired',
    ],
    [
      'an unknown result',
      { kind: 'guessed', obligation: 'postcondition' },
      'a Worker gave the unknown result guessed',
    ],
    [
      'a state value that is no bigint',
      {
        kind: 'refuted',
        obligation: 'postcondition',
        counterexample: { x: 1 },
      },
      'not a bigint: 1',
    ],
    [
      'a variant that is no bigint',
      {
        kind: 'refuted',
        obligation: 'postcondition',
        counterexample: {},
        variantBefore: 1,
      },
      'not a bigint: 1',
    ],
    [
      'a seed that is no number',
      {
        kind: 'checked by sampling',
        obligation: 'postcondition',
        samples: 40,
        seed: '3',
      },
      'not a number: 3',
    ],
  ])('refuses %s, naming what it found', (_, value, message) => {
    expect(() => resultFrom(value, 'postcondition')).toThrow(
      new TypeError(message),
    );
  });
});
