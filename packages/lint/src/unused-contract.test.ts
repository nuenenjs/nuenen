import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { Linter } from 'eslint';
import { parser } from 'typescript-eslint';
import { unusedContract } from '../src/unused-contract.ts';

const lint = (code: string): readonly string[] => {
  const linter = new Linter();
  const messages = linter.verify(
    code,
    [
      {
        files: ['**/*.ts'],
        languageOptions: { parser },
        plugins: {
          structured: { rules: { 'unused-contract': unusedContract } },
        },
        rules: { 'structured/unused-contract': 'error' },
      },
    ],
    'example.ts',
  );

  return messages.map((message) => message.message);
};

describe('a contract nothing implements is visible to a linter', () => {
  it('reports an exported contract that nothing refers to', () => {
    // The rule an annotation comment makes impossible: a comment cannot be enumerated, an unused export can.
    const messages = lint(`
      export const forgotten = {
        requires: { kind: 'bool-lit', value: true },
      };
    `);

    assert.equal(messages.length, 1);
    assert.match(messages[0] ?? '', /nothing here refers to it/);
  });

  it('reports nothing when the contract is used', () => {
    assert.deepEqual(
      lint(`
        export const checked = { requires: { kind: 'bool-lit', value: true } };
        export const guarded = implementsContract(checked, statement, body);
      `),
      [],
    );
  });

  it('ignores an exported value that is not contract-shaped', () => {
    assert.deepEqual(
      lint(`export const unrelated = { hello: 'world' };`),
      [],
      'only a value carrying a contract condition is a candidate',
    );
  });

  it('does not mistake the declaration for a use', () => {
    // The bug this rule had first: the declaration's own identifier was counted as a reference, so every contract
    // looked used and the rule never fired.
    const messages = lint(
      `export const neverUsed = { ensures: { kind: 'bool-lit', value: true } };`,
    );

    assert.equal(
      messages.length,
      1,
      'its own declaration must not count as a reference',
    );
  });
});
