import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { IntExpr, Predicate } from '../../calculus/src/index.ts';
import { evaluate } from '../../calculus/src/index.ts';
import { check } from '../../check/src/index.ts';
import { Int53 } from '../src/index.ts';

/** Every state of a finite domain, so a `check` verdict can be compared with a direct evaluation. */
function everyState(
  domain: Readonly<
    Record<string, { readonly min: bigint; readonly max: bigint }>
  >,
  holds: (state: Readonly<Record<string, bigint>>) => boolean,
): boolean {
  const names = Object.keys(domain).sort();
  const walk = (index: number, state: Record<string, bigint>): boolean => {
    const name = names[index];

    if (name === undefined) {
      return holds(state);
    }

    const range = domain[name];

    if (range === undefined) {
      return true;
    }

    for (let value = range.min; value <= range.max; value++) {
      state[name] = value;

      if (!walk(index + 1, state)) {
        return false;
      }
    }

    return true;
  };

  return walk(0, {});
}

// The trap table from the design, as a table. Every row must refuse with its own code: the boundary does not guess,
// it names the reason a JavaScript number is not a mathematical integer.
describe('Int53 refuses by name', () => {
  const cases: readonly (readonly [number, string])[] = [
    [Number.NaN, 'notAnInteger'],
    [Number.POSITIVE_INFINITY, 'notAnInteger'],
    [Number.NEGATIVE_INFINITY, 'notAnInteger'],
    [1.5, 'notAnInteger'],
    [-0.5, 'notAnInteger'],
    [-0, 'negativeZero'],
    [Number.MAX_SAFE_INTEGER + 1, 'int53Overflow'],
  ];

  for (const [value, trap] of cases) {
    it(`refuses ${String(value)} as ${trap}`, () => {
      const narrowed = Int53.fromNumber(value);

      assert.ok('kind' in narrowed, `${String(value)} must be refused`);
      assert.equal(narrowed.trap, trap);
    });
  }

  const accepted: readonly number[] = [
    0,
    1,
    -1,
    Number.MAX_SAFE_INTEGER,
    Number.MIN_SAFE_INTEGER,
    42,
  ];

  for (const value of accepted) {
    it(`accepts ${String(value)} exactly`, () => {
      const narrowed = Int53.fromNumber(value);

      assert.ok(!('kind' in narrowed), `${String(value)} must be accepted`);
      assert.equal(
        narrowed.value,
        BigInt(value),
        'the bigint must equal the number, not merely approximate it',
      );
    });
  }

  it('accepts zero but not negative zero, because Object.is distinguishes them', () => {
    assert.ok(!('kind' in Int53.fromNumber(0)));
    assert.ok('kind' in Int53.fromNumber(-0));
  });
});

// The claim this package exists for: ONE declaration drives a runtime guard and the same obligation AST that `check`
// consumes. If those two disagree, the contract is decoration.
describe('one contract drives both a guard and the proof path', () => {
  const nVar = { kind: 'int-var', name: 'n' } as const;
  const mVar = { kind: 'int-var', name: 'm' } as const;
  const lit = (value: bigint): IntExpr => ({ kind: 'int-lit', value });

  // n >= 0 => n >= 0. Trivial, and that is the point: the formula is one value used by both surfaces.
  const requiresN: Predicate = { kind: 'le', left: lit(0n), right: nVar };
  const ensuresM: Predicate = { kind: 'eq', left: mVar, right: nVar };

  it('the same predicate decides the same way at the same state', () => {
    // The runtime guard evaluates the contract's predicate at a concrete state; `check` decides the SAME value as an
    // obligation formula. This is the equivalence that makes "one contract, more than once" true rather than a claim:
    // for every state in the domain, `evaluate` and `decide` must agree.
    const domain = { n: { min: 0n, max: 3n }, m: { min: 0n, max: 3n } };
    const obligations = [
      {
        id: 'guard.requires',
        origin: { kind: 'loop-invariant-init' as const },
        formula: requiresN,
      },
      {
        id: 'guard.ensures',
        origin: { kind: 'loop-postcondition' as const },
        formula: ensuresM,
      },
    ];
    const results = check(obligations, { domain });
    const requiresVerdict = results[0]?.verdict;
    const ensuresVerdict = results[1]?.verdict;

    // `check` answers for the WHOLE domain, so it is refuted exactly when some state violates the formula.
    const requiresHoldsEverywhere = everyState(domain, (state) =>
      evaluate(requiresN, state),
    );
    const ensuresHoldsEverywhere = everyState(domain, (state) =>
      evaluate(ensuresM, state),
    );

    assert.equal(requiresVerdict?.kind === 'proved', requiresHoldsEverywhere);
    assert.equal(ensuresVerdict?.kind === 'proved', ensuresHoldsEverywhere);
    assert.equal(
      ensuresVerdict?.kind === 'refuted',
      !ensuresHoldsEverywhere,
      'm = n cannot hold for every m',
    );
  });

  it('a contract value is reusable across two modules', async () => {
    // The value is plain data, so a second module can import it and read the same predicates. This is what an
    // annotation comment cannot do. `deepEqual` rather than `===` because two dynamic imports of the same module
    // return distinct namespace objects whose exports are the same value.
    const first = await import('./fixtures/consumer-a.ts');
    const second = await import('./fixtures/consumer-b.ts');

    assert.deepEqual(
      first.sharedContract,
      second.sharedContract,
      'both modules must read the same contract value',
    );
    assert.deepEqual(first.sharedRequires(), second.sharedRequires());
    assert.equal(
      second.sharedContract.name,
      'nonNegative',
      'a named contract a violation can quote',
    );
  });
});
