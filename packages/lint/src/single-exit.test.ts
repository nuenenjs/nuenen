import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { Linter } from 'eslint';
import { parser } from 'typescript-eslint';
import { singleExitPerFunction } from '../src/single-exit.ts';

// The rule is checked through the real Linter and the real TypeScript parser, so what is proved is what ships. Raw
// `Linter` with no parser would reject every snippet as a syntax error, and an empty message list would then read as a
// rule that passed.
const lint = (code: string): readonly (number | undefined)[] => {
  const linter = new Linter();
  const messages = linter.verify(
    code,
    [
      {
        files: ['**/*.ts'],
        languageOptions: { parser },
        plugins: {
          structured: {
            rules: { 'single-exit-per-function': singleExitPerFunction },
          },
        },
        rules: { 'structured/single-exit-per-function': 'error' },
      },
    ],
    // The parser needs the file NAME to know it is TypeScript; without it every snippet is a parse error, and a parse
    // error produces a message list that a careless assertion reads as a pass.
    'example.ts',
  );

  return messages.map((message) => message.line);
};

describe('single exit per function', () => {
  it('accepts a function with one trailing exit', () => {
    assert.deepEqual(
      lint(`
        function f(n: number): number {
          const doubled = n * 2;
          return doubled;
        }
      `),
      [],
    );
  });

  it('accepts a function with no explicit return', () => {
    assert.deepEqual(
      lint(`
        function f(n: number): void {
          console.log(n);
        }
      `),
      [],
    );
  });

  it('reports a return in the middle of a body', () => {
    const lines = lint(`
      function f(n: number): number {
        if (n < 0) {
          return 0;
        }
        return n;
      }
    `);

    assert.equal(lines.length, 1, 'the second return is the second exit');
    // Line 6 of the snippet: the `return n` after the branch. The snippet starts with a newline, so the function's
    // first line is 2 and the second return is on 6.
    assert.equal(lines[0], 6, 'and it is reported where it sits');
  });

  it('reports an early return in a loop', () => {
    const lines = lint(`
      function find(values: number[], target: number): number {
        for (const value of values) {
          if (value === target) {
            return value;
          }
        }
        return -1;
      }
    `);

    assert.ok(
      lines.length >= 1,
      'a return inside a loop is an exit before the body ends',
    );
  });

  it('treats an arrow function as its own function', () => {
    assert.deepEqual(
      lint(`const f = (n: number): number => n * 2;`),
      [],
      'a concise arrow has exactly one exit',
    );
  });

  it('counts each function separately, not the file', () => {
    assert.deepEqual(
      lint(`
        function a(): number { return 1; }
        function b(): number { return 2; }
      `),
      [],
      'two single-exit functions are fine',
    );
  });
});
