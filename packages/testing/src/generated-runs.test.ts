import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import type { Contract } from '../../contracts/src/index.ts';
import { generateTest } from '../src/index.ts';
import { theContract } from './fixtures/contract.ts';
import { statement } from './fixtures/statement.ts';

/**
 * The claim slice 3 exists to make is that a generated file is a REAL test: it runs, and it goes red when the contract
 * is violated. Asserting on the file's text would not show that, so these write the file and run it.
 *
 * The generated file imports `@layzee/dijkstra-testing`, which is not installed, so the fixture rewrites that one
 * specifier to a relative path. Nothing else about the file is touched: rewriting more would weaken what is being
 * proved.
 */
describe('a generated test file really runs', () => {
  // Resolved against this FILE (`packages/testing/src/generated-runs.test.ts`), so `../src/` is the package's source.
  const testingEntry = new URL('../src/index.ts', import.meta.url).href;

  const run = (
    source: string,
    contractValue: Contract,
  ): {
    readonly failed: number;
    readonly passed: number;
    readonly output: string;
  } => {
    // Inside the repository, so the temp directory inherits the same module resolution a real generated file would.
    // `new URL('.', import.meta.url)` yields the FILE itself, not its directory, so the path is taken from the file.
    const directory = mkdtempSync(
      join(dirname(fileURLToPath(import.meta.url)), '.generated-'),
    );
    const file = join(directory, 'generated.test.ts');

    writeFileSync(
      join(directory, 'contract.ts'),
      renderModule('theContract', contractValue),
    );
    writeFileSync(
      join(directory, 'statement.ts'),
      renderModule('statement', statement),
    );
    // Written AS GENERATED: `harnessFrom` already names a resolvable module, so nothing here rewrites the source.
    // Rewriting it would mean the file under test is not quite the file the generator produced.
    writeFileSync(file, source);

    try {
      // `NODE_TEST_CONTEXT` is inherited from the outer runner, which makes the child report through the parent's
      // channel instead of printing its own summary. A spawned suite must clear it, or it produces no stdout at all and
      // a parser counts zero of everything.
      const childEnvironment = { ...process.env };

      delete childEnvironment['NODE_TEST_CONTEXT'];

      const output = execFileSync(process.execPath, ['--test', file], {
        encoding: 'utf8',
        stdio: 'pipe',
        env: childEnvironment,
      });

      return {
        passed: count(output, 'pass'),
        failed: count(output, 'fail'),
        output,
      };
    } catch (error) {
      // A load failure writes to stderr and leaves stdout empty, so BOTH are captured: a test that silently counted
      // zero of each would look exactly like a run that found nothing wrong.
      const stdout = captured(error, 'stdout');
      const stderr = captured(error, 'stderr');
      const output = `stdout:\n${stdout}\nstderr:\n${stderr}`;

      return {
        passed: count(output, 'pass'),
        failed: count(output, 'fail'),
        output,
      };
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  };

  it('goes red when the contract is violated', () => {
    // `neverTwo` is violated at n = 2 inside 0..3, so an enumerating harness finds it and the test fails.
    const generated = generateTest(theContract, statement, {
      importFrom: './contract.ts',
      exportName: 'theContract',
      statementFrom: './statement.ts',
      harnessFrom: testingEntry,
    });
    const result = run(generated.source, theContract);

    assert.ok(
      result.failed > 0,
      `a generated test for a violated contract must fail; output was:\n${result.output}`,
    );
  });

  it('goes green when the contract holds everywhere in its domain', () => {
    const holding = generateTest(
      {
        name: 'nonNegative',
        requires: {
          kind: 'le',
          left: { kind: 'int-lit', value: 0n },
          right: { kind: 'int-var', name: 'n' },
        },
        ensures: {
          kind: 'le',
          left: { kind: 'int-lit', value: 0n },
          right: { kind: 'int-var', name: 'n' },
        },
        domain: { n: { min: 0n, max: 3n } },
      },
      statement,
      {
        importFrom: './contract.ts',
        exportName: 'theContract',
        statementFrom: './statement.ts',
        harnessFrom: testingEntry,
      },
    );
    const result = run(holding.source, {
      name: 'nonNegative',
      requires: {
        kind: 'le',
        left: { kind: 'int-lit', value: 0n },
        right: { kind: 'int-var', name: 'n' },
      },
      ensures: {
        kind: 'le',
        left: { kind: 'int-lit', value: 0n },
        right: { kind: 'int-var', name: 'n' },
      },
      domain: { n: { min: 0n, max: 3n } },
    });

    assert.equal(
      result.failed,
      0,
      `a contract that holds everywhere must produce a green test; output was:\n${result.output}`,
    );
    assert.ok(result.passed > 0, 'and it must actually run something');
  });
});

/** A captured stream from a failed child process, without asserting the error's shape. */
function captured(error: unknown, stream: 'stdout' | 'stderr'): string {
  if (typeof error !== 'object' || error === null) {
    return '';
  }

  const value: unknown = Reflect.get(error, stream);

  return typeof value === 'string' ? value : '';
}

function count(output: string, kind: 'pass' | 'fail'): number {
  // Nx colourises the child's output, so the summary lines arrive wrapped in ANSI escapes. Stripping them is what
  // makes this count anything at all: without it the regex matched nothing, every run looked like zero of each, and a
  // suite that never ran was indistinguishable from one that found nothing wrong.
  const plain = output.replaceAll(/\u001B\[[\d;]*m/gu, '');
  const match = new RegExp(`^\\u2139 ${kind} (\\d+)$`, 'mu').exec(plain);

  return match?.[1] === undefined ? 0 : Number.parseInt(match[1], 10);
}

/** A module that exports one value, self-contained: no imports, so it resolves from any directory. */
function renderModule(name: string, value: unknown): string {
  return `export const ${name} = ${render(value)};\n`;
}

/**
 * A value as a TypeScript expression. Hand-written rather than `JSON.stringify`, which throws on a `bigint` and cannot
 * express the bigint literals a contract's formulas are made of.
 */
function render(value: unknown): string {
  if (typeof value === 'bigint') {
    return `${String(value)}n`;
  }

  if (Array.isArray(value)) {
    return `[${value.map(render).join(', ')}]`;
  }

  if (typeof value === 'object' && value !== null) {
    const entries = Object.entries(value).map(
      ([key, item]) => `${key}: ${render(item)}`,
    );

    return `{ ${entries.join(', ')} }`;
  }

  return JSON.stringify(value);
}
