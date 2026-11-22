/**
 * Every way a JavaScript `number` can fail to be a mathematical integer this calculus accepts. A closed union, so a
 * `switch` over it that forgets a member fails the build rather than silently accepting a value.
 */
export type Int53Trap = 'notAnInteger' | 'int53Overflow' | 'negativeZero';

export interface Int53Refusal {
  readonly kind: 'refused';
  readonly trap: Int53Trap;
  readonly value: number;
}

/**
 * A JavaScript `number` that is known to be an exact mathematical integer within the range a `number` can carry.
 *
 * This type exists so the narrowing is done ONCE, by {@link Int53.fromNumber}, and a caller that has one can hand its
 * `bigint` to the calculus without the calculus ever accepting a `number`. The calculus has one arithmetic sort, and
 * this is the only door a `number` may come through.
 */
export interface Int53Integer {
  readonly value: bigint;
}

export const Int53 = {
  /**
   * Narrows a `number` to a mathematical integer, or names why it cannot be one.
   *
   * Returns a refusal rather than throwing, so a caller decides the policy and a value never becomes a trap halfway
   * through a computation. `-0` is refused rather than folded into `0`: `-0 === 0` holds while `Object.is(-0, 0)`
   * does not, so accepting it would make the boundary depend on which equality the caller happened to use.
   */
  fromNumber(value: number): Int53Integer | Int53Refusal {
    if (Number.isNaN(value) || !Number.isFinite(value)) {
      return { kind: 'refused', trap: 'notAnInteger', value };
    }

    if (!Number.isInteger(value)) {
      return { kind: 'refused', trap: 'notAnInteger', value };
    }

    if (Object.is(value, -0)) {
      return { kind: 'refused', trap: 'negativeZero', value };
    }

    if (!Number.isSafeInteger(value)) {
      return { kind: 'refused', trap: 'int53Overflow', value };
    }

    return { value: BigInt(value) };
  },

  /** True when the narrowing succeeded, so a caller can write an ordinary guard. */
  isAccepted(value: Int53Integer | Int53Refusal): value is Int53Integer {
    return !('kind' in value);
  },
};
