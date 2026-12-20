import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

function inputsOf(target: string): readonly unknown[] {
  const project: unknown = JSON.parse(
    readFileSync(join(import.meta.dirname, '..', 'project.json'), 'utf8'),
  );

  if (
    typeof project !== 'object' ||
    project === null ||
    !('targets' in project) ||
    typeof project.targets !== 'object' ||
    project.targets === null
  ) {
    return [];
  }

  const targets: readonly (readonly [string, unknown])[] = Object.entries(
    project.targets,
  );
  const entry = targets.find(([name]) => name === target)?.[1];

  if (typeof entry !== 'object' || entry === null || !('inputs' in entry)) {
    return [];
  }

  const inputs: unknown = entry.inputs;

  return Array.isArray(inputs) ? inputs : [];
}

function assertHasInput(
  target: string,
  input: Readonly<Record<string, string>>,
): void {
  assert.ok(
    inputsOf(target).some(
      (candidate) => JSON.stringify(candidate) === JSON.stringify(input),
    ),
    `tooling:${target} lacks the input ${JSON.stringify(input)}`,
  );
}

test('typecheck hashes the git-ignored engine-written mod types through their digest', () => {
  assertHasInput('typecheck', {
    runtime: 'node tools/mod-types-hash.ts --digest',
  });
});

test('public-paths hashes the git folder and environment it reads through its inputs digest', () => {
  assertHasInput('public-paths', {
    runtime: 'node tools/public-paths.ts --inputs',
  });
});

['GSD_PATH_WORKTREE_ROOT', 'HOME', 'USERPROFILE'].forEach((variable) => {
  test(`public-paths hashes the environment variable ${variable}`, () => {
    assertHasInput('public-paths', { env: variable });
  });
});
