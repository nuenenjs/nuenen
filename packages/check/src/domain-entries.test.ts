import {
  bool,
  equal,
  integer,
  less,
  program,
  skip,
  variable,
} from '@nuenen/calculus';
import { describe, expect, it } from 'vitest';
import { check, type CheckOptions } from './index.ts';

const x = variable('x');

// x < 0 is false at x = 0, so no domain entry for x may let it come back proved.
const negative = program({
  variables: { x: 'integer' },
  precondition: bool(true),
  body: skip(),
  postcondition: less(x, integer(0n)),
});

// Options as a caller without TypeScript could pass them: an entry for x the types do not allow.
function withEntry(entry: unknown, workers?: number): CheckOptions {
  const options: CheckOptions =
    workers === undefined ? { domain: {} } : { domain: {}, workers };
  Reflect.set(options.domain ?? {}, 'x', entry);

  return options;
}

describe('a domain entry that is not a boolean or two bigint bounds', () => {
  it.each([
    ['the string integer', 'integer', undefined],
    ['the string integer', 'integer', 1],
    ['a min without a max', { min: 0n }, undefined],
    ['a min without a max', { min: 0n }, 1],
    ['a max that is NaN', { min: 0n, max: Number.NaN }, undefined],
    ['a max that is NaN', { min: 0n, max: Number.NaN }, 1],
    ['an empty object', {}, undefined],
    ['an empty object', {}, 1],
  ])(
    'throws a TypeError naming domain for %s (%o), with workers %s',
    async (_, entry, workers) => {
      const thrown = await check(negative, withEntry(entry, workers)).then(
        () => undefined,
        (error: unknown) => error,
      );

      expect(thrown).toBeInstanceOf(TypeError);
      expect(thrown).toHaveProperty(
        'message',
        expect.stringMatching(/^check: domain/),
      );
    },
  );
});

describe('a domain that is not an object', () => {
  it.each([null, 'x'])(
    'throws a TypeError naming domain for %o',
    async (domain) => {
      const options: CheckOptions = {};
      Reflect.set(options, 'domain', domain);

      await expect(check(negative, options)).rejects.toThrow(
        new TypeError(
          `check: domain must be an object of entries, got ${String(domain)}`,
        ),
      );
    },
  );
});

describe('an empty domain entry for a name the obligation does not read', () => {
  it('still refuses the obligation as an empty or inverted domain', async () => {
    const results = await check(negative, {
      domain: { x: { min: -1n, max: 1n }, y: { min: 1n, max: 0n } },
    });

    expect(results).toStrictEqual([
      {
        kind: 'refused',
        obligation: 'postcondition',
        reason: 'empty or inverted domain',
      },
    ]);
  });
});

describe('a domain entry of another kind than its name', () => {
  const b = variable('b');
  const c = variable('c');
  // b = c is false at b = true, c = false, a state the integer entries below never reach.
  const sameBooleans = program({
    variables: { b: 'boolean', c: 'boolean' },
    precondition: bool(true),
    body: skip(),
    postcondition: equal(b, c),
  });

  it('is refused, never enumerated, as integer entries for boolean names', async () => {
    const results = await check(sameBooleans, {
      domain: { b: { min: 0n, max: 0n }, c: { min: 0n, max: 0n } },
    });

    expect(results).toStrictEqual([
      {
        kind: 'refused',
        obligation: 'postcondition',
        reason: 'domain entry of another kind than its name',
      },
    ]);
  });

  it('is refused, never enumerated, as a boolean entry for an integer name', async () => {
    const results = await check(negative, { domain: { x: 'boolean' } });

    expect(results).toStrictEqual([
      {
        kind: 'refused',
        obligation: 'postcondition',
        reason: 'domain entry of another kind than its name',
      },
    ]);
  });
});
