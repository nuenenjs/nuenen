import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { interpolateArgsIntoCommand } from 'nx/src/executors/run-commands/run-commands.impl.js';

const root = join(import.meta.dirname, '..');

function entryOf(value: unknown, key: string): unknown {
  return typeof value === 'object' && value !== null
    ? Object.entries(value).find(([name]) => name === key)?.[1]
    : undefined;
}

function targetOf(projectFile: string, target: string): unknown {
  const project: unknown = JSON.parse(
    readFileSync(join(root, projectFile), 'utf8'),
  );

  return entryOf(entryOf(project, 'targets'), target);
}

function stringOf(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

// The folders of the workspace's other Nx projects, from their tracked project.json files.
function otherProjectRoots(): readonly string[] {
  return execFileSync('git', ['ls-files', '-z', '--', '*project.json'], {
    cwd: root,
    encoding: 'utf8',
  })
    .split('\0')
    .filter((file) => file !== '' && file !== 'project.json')
    .map((file) => `${dirname(file)}/`);
}

test('tooling:lint lints no file of another Nx project', () => {
  const command = stringOf(
    entryOf(targetOf('project.json', 'lint'), 'command'),
  );
  const ignored = [...command.matchAll(/--ignore-pattern "([^"]+)"/g)].map(
    ([, pattern = '']) => pattern,
  );
  const roots = otherProjectRoots();

  assert.ok(roots.length > 0);
  assert.deepEqual(
    roots.filter((folder) => !ignored.some((p) => folder.startsWith(p))),
    [],
  );
});

['typecheck', 'test', 'test-browser'].forEach((target) => {
  test(`check:${target} hashes fast-check, which its sources import, beside z3-solver`, () => {
    const inputs = entryOf(
      targetOf('packages/check/project.json', target),
      'inputs',
    );
    const listed: readonly unknown[] = Array.isArray(inputs) ? inputs : [];
    const dependencies = listed.flatMap((input) => {
      const names: unknown = entryOf(input, 'externalDependencies');

      return Array.isArray(names)
        ? names.filter((n) => typeof n === 'string')
        : [];
    });

    assert.ok(
      dependencies.includes('fast-check'),
      JSON.stringify(dependencies),
    );
    assert.ok(dependencies.includes('z3-solver'), JSON.stringify(dependencies));
  });
});

// The command Nx runs for a package's mutate target, with the target's own options and the given overrides.
function mutateCommand(
  name: string,
  overrides: Readonly<Record<string, string>>,
): string {
  const target = targetOf(`packages/${name}/project.json`, 'mutate');
  const options = entryOf(target, 'options');

  return interpolateArgsIntoCommand(
    stringOf(entryOf(target, 'command')),
    {
      parsedArgs: {
        config: stringOf(entryOf(options, 'config')),
        ...overrides,
      },
      unknownOptions: {},
      unparsedCommandArgs: {},
      __unparsed__: [],
    },
    true,
  );
}

function strykerMutate(name: string): unknown {
  const config: unknown = JSON.parse(
    readFileSync(join(root, 'packages', name, 'stryker.config.json'), 'utf8'),
  );

  return entryOf(config, 'mutate');
}

['calculus', 'check', 'smt', 'interpreter'].forEach((name) => {
  test(`${name}:mutate without --mutate hands StrykerJS its stryker.config.json selection, never the repository root`, () => {
    const patterns = (
      / --mutate (\S+)$/.exec(mutateCommand(name, {}))?.[1] ?? ''
    ).split(',');
    const prefix = `../../packages/${name}/`;

    assert.ok(!patterns.includes('../../'), patterns.join(','));
    assert.deepEqual(
      patterns.map((pattern) =>
        pattern.startsWith(prefix) ? pattern.slice(prefix.length) : pattern,
      ),
      strykerMutate(name),
    );
  });

  test(`${name}:mutate with --mutate=<file> hands StrykerJS that file from the package folder`, () => {
    const file = `packages/${name}/src/index.ts`;

    assert.ok(
      mutateCommand(name, { mutate: file }).endsWith(
        ` run stryker.config.json --mutate ../../${file}`,
      ),
    );
  });
});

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
