import {
  atLeast,
  bool,
  integer,
  multiply,
  program,
  skip,
  subrange,
  variable,
} from '@nuenen/calculus';
import { describe, expect, it } from 'vitest';
import { check } from './index.ts';

const x = variable('x');

const squareNotNegative = program({
  variables: { x: 'integer' },
  precondition: bool(true),
  body: skip(),
  postcondition: atLeast(multiply(x, x), integer(0n)),
});

describe('a result proved over a domain', () => {
  it('carries the domain it was proved over', async () => {
    const results = await check(squareNotNegative, {
      domain: { x: { min: -3n, max: 3n } },
    });

    expect(results).toMatchObject([
      {
        kind: 'proved over a domain',
        domain: { x: { min: -3n, max: 3n } },
      },
    ]);
  });

  it('carries a subrange name with the part of its entry inside the subrange', async () => {
    const results = await check(
      program({
        variables: { x: subrange(0n, 2n) },
        precondition: bool(true),
        body: skip(),
        postcondition: atLeast(multiply(x, x), integer(0n)),
      }),
      { domain: { x: { min: -3n, max: 3n } } },
    );

    expect(results).toMatchObject([
      {
        kind: 'proved over a domain',
        domain: { x: { min: 0n, max: 2n } },
      },
    ]);
  });

  it('carries the domain it was proved over when decided in Workers', async () => {
    const results = await check(squareNotNegative, {
      domain: { x: { min: -3n, max: 3n } },
      workers: 2,
    });

    expect(results).toMatchObject([
      {
        kind: 'proved over a domain',
        domain: { x: { min: -3n, max: 3n } },
      },
    ]);
  });
});
