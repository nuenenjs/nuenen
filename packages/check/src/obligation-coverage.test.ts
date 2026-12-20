import {
  assign,
  bool,
  compose,
  equal,
  greater,
  guard,
  integer,
  local,
  program,
  repetition,
  skip,
  specificationStatement,
  subrange,
  subtract,
  variable,
  type Program,
} from '@nuenen/calculus';
import { describe, expect, it } from 'vitest';
import { check } from './index.ts';

const n = variable('n');
const m = variable('m');
const x = variable('x');

const countDown = (counter: typeof n, name: string) =>
  repetition(
    [
      guard(
        greater(counter, integer(0n)),
        assign([name], [subtract(counter, integer(1n))]),
      ),
    ],
    { invariant: bool(true), variant: counter },
  );

const wrongPrograms: readonly (readonly [string, Program])[] = [
  [
    'a narrowing after a repetition',
    program({
      variables: { x: subrange(0n, 10n), n: 'integer' },
      precondition: bool(true),
      body: compose(countDown(n, 'n'), assign(['x'], [integer(100n)])),
      postcondition: bool(true),
    }),
  ],
  [
    'an outer repetition that never ends around an inner one',
    program({
      variables: { n: 'integer', m: 'integer' },
      precondition: bool(true),
      body: repetition([guard(greater(n, integer(0n)), countDown(m, 'm'))], {
        invariant: bool(true),
        variant: n,
      }),
      postcondition: bool(true),
    }),
  ],
  [
    'a local block starting outside its subrange',
    program({
      variables: { n: 'integer' },
      precondition: bool(true),
      body: local(
        { t: { type: subrange(0n, 3n), value: integer(5n) } },
        skip(),
      ),
      postcondition: bool(true),
    }),
  ],
  [
    'a specification statement leaving its frame outside its subrange',
    program({
      variables: { x: subrange(0n, 10n) },
      precondition: bool(true),
      body: specificationStatement({
        frame: ['x'],
        precondition: bool(true),
        postcondition: equal(x, integer(100n)),
      }),
      postcondition: bool(true),
    }),
  ],
];

const domain = {
  n: { min: 0n, max: 3n },
  m: { min: 0n, max: 3n },
  x: { min: 0n, max: 10n },
  x1: { min: 0n, max: 100n },
} as const;

describe('a program whose obligations calculus once left out', () => {
  it.each(wrongPrograms)(
    '%s is not reported with every obligation proved',
    async (_, wrong) => {
      const results = await check(wrong, { domain });

      expect(results.map(({ kind }) => kind)).toContain('refuted');
    },
  );
});
