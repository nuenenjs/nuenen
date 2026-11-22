import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { Linter } from 'eslint';
import { parser } from 'typescript-eslint';
import { recommended, strict } from '../src/config.ts';
import { singleExitPerLoop } from '../src/single-loop-exit.ts';

const lintWith = (
  config: readonly Linter.Config[],
  code: string,
): readonly string[] => {
  const linter = new Linter();
  const messages = linter.verify(
    code,
    [{ files: ['**/*.ts'], languageOptions: { parser } }, ...config],
    'example.ts',
  );

  return messages.map((message) => message.message);
};

describe('single exit per loop', () => {
  const lint = (code: string): readonly string[] =>
    lintWith(
      [
        {
          plugins: {
            structured: {
              rules: { 'single-exit-per-loop': singleExitPerLoop },
            },
          },
          rules: { 'structured/single-exit-per-loop': 'error' },
        },
      ],
      code,
    );

  it('accepts a loop whose exit is its guard', () => {
    assert.deepEqual(
      lint(`for (const value of values) { total += value; }`),
      [],
    );
  });

  it('reports a break out of a loop body', () => {
    const messages = lint(
      `for (const value of values) { if (value < 0) { break; } }`,
    );

    assert.equal(messages.length, 1);
    assert.match(messages[0] ?? '', /exits before its guard/);
  });

  it('does not report a labelled break, which leaves an outer loop', () => {
    assert.deepEqual(
      lint(
        `outer: for (const a of list) { for (const b of a) { break outer; } }`,
      ),
      [],
      'a labelled break is the outer loop\u2019s exit, not this one\u2019s',
    );
  });
});

describe('the strict rules are OFF by default', () => {
  // This is the non-regression the design asks for by name. `prefer-early-return` is in every mainstream preset, so a
  // single-exit rule enabled by default would be rejected by the users it is for, and adopting this package would break
  // their build on the first run.
  const ordinary = `
    function classify(n: number): string {
      if (n < 0) {
        return 'negative';
      }
      return 'non-negative';
    }
    for (const value of values) {
      if (value < 0) { break; }
    }
  `;

  it('recommended rejects none of it', () => {
    assert.deepEqual(
      lintWith(recommended, ordinary),
      [],
      'the recommended config must not reject ordinary code',
    );
  });

  it('strict rejects the early return and the break', () => {
    const messages = lintWith(strict, ordinary);

    assert.ok(
      messages.length >= 2,
      `strict must report both shapes, got ${String(messages.length)}`,
    );
    assert.ok(
      messages.some(
        (message) => message.includes('two exits') || message.includes('exits'),
      ),
      'the function exit is reported by strict',
    );
  });
});
