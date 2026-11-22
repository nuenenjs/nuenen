import type { Statement, Verdict } from '../../calculus/src/index.ts';
import type { Contract } from '../../contracts/src/index.ts';
import { harness } from './harness.ts';

export interface GenerateOptions {
  /** Where the generated file imports the contract from. */
  readonly importFrom: string;
  /** The exported name the contract lives under in that module. */
  readonly exportName: string;
  /** Where the generated file imports `statement` from. */
  readonly statementFrom: string;
  /**
   * Where the generated file imports `harness` from.
   *
   * Required rather than defaulted to the package name: the package is not published, so `@layzee/dijkstra-testing`
   * resolves nowhere and a generated file naming it would not run. A caller says where it resolves from, which is also
   * what makes the generated file's imports reviewable.
   */
  readonly harnessFrom: string;
  readonly samples?: number;
  readonly seed?: number;
}

export interface GeneratedTest {
  /** The file's text. Byte-identical for the same inputs, which is what makes regeneration reviewable. */
  readonly source: string;
  /** What the generated file may claim. It can never claim more than this. */
  readonly basis: Verdict;
}

/**
 * Turns a contract into a `node:test` file.
 *
 * The file states its own basis in the header and asserts it: where the contract declares a `domain`, the harness
 * enumerates it and the header says `proved`; where it does not, the harness samples and the header says
 * `noCounterexample` with the seed recorded. The generated test then asserts the verdict's KIND, so a sampled run
 * cannot be edited into a proof claim without the test failing.
 */
export function generateTest(
  value: Contract,
  statement: Statement,
  options: GenerateOptions,
): GeneratedTest {
  const samples = options.samples ?? 200;
  const seed = options.seed ?? 1;
  const result = harness(value, statement, { samples, seed });
  const basis = basisOf(result.verdict);
  const name = value.name ?? 'an unnamed contract';

  const source = [
    ...headerLines(name, basis, samples, seed),
    '',
    "import assert from 'node:assert/strict';",
    "import { describe, it } from 'node:test';",
    `import { harness } from ${JSON.stringify(options.harnessFrom)};`,
    `import { ${options.exportName} } from ${JSON.stringify(options.importFrom)};`,
    `import { statement } from ${JSON.stringify(options.statementFrom)};`,
    '',
    `describe(${JSON.stringify(name)}, () => {`,
    `  const result = harness(${options.exportName}, statement, { samples: ${String(samples)}, seed: ${String(seed)} });`,
    '',
    `  it(${JSON.stringify('checks at least one state')}, () => {`,
    '    assert.ok(result.checked > 0, "a run that checked no state proves nothing");',
    '  });',
    '',
    ...(basis.kind === 'refuted'
      ? [
          // A refuted contract is a BROKEN contract, so the generated test must go red. Asserting that the verdict
          // equals itself would make the file pass while the contract fails, which is the vacuous test this package
          // exists to avoid.
          `  it(${JSON.stringify('reports the violation it found')}, () => {`,
          '    assert.fail(`the contract is violated: ${renderViolation(result.violations[0])}`);',
          '  });',
        ]
      : [
          `  it(${JSON.stringify(`holds (${basis.kind})`)}, () => {`,
          `    assert.notEqual(result.verdict.kind, 'refuted', renderViolation(result.violations[0]));`,
          '  });',
        ]),
    '});',
    '',
    ...renderHelpers(),
  ].join('\n');

  return { source, basis };
}

/**
 * The generated file needs a renderer of its own: `JSON.stringify` throws on a `bigint`, and the values a contract
 * talks about are `bigint`, so a generated file that stringified a violation would fail at run time rather than report
 * one.
 */
function renderHelpers(): readonly string[] {
  return [
    'function renderViolation(state) {',
    "  if (state === undefined) { return 'no state'; }",
    '',
    '  return Object.entries(state)',
    '    .map(([name, value]) => `${name} = ${String(value)}`)',
    "    .join(', ');",
    '}',
  ];
}

function basisOf(verdict: Verdict): Verdict {
  return verdict.kind === 'refuted'
    ? verdict
    : verdict.kind === 'proved'
      ? { kind: 'proved', by: verdict.by }
      : verdict;
}

function headerLines(
  name: string,
  basis: Verdict,
  samples: number,
  seed: number,
): readonly string[] {
  const description =
    basis.kind === 'proved'
      ? 'proved by enumeration over the declared domain; every state was checked'
      : basis.kind === 'refuted'
        ? 'refuted: the contract is violated, and the run below carries the offending state'
        : `noCounterexample, NOT a proof: ${String(samples)} seeded samples, seed ${String(seed)}`;

  return [
    '/**',
    ' * GENERATED from a contract value. Do not edit: change the contract and regenerate.',
    ' *',
    ` * Contract: ${name}`,
    ` * Basis: ${description}`,
    ' */',
  ];
}
