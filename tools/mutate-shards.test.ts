import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { test } from 'node:test';
import { mutateShards, type Workspace } from './mutate-shards.ts';
import { tempDir } from './temp-dir.ts';

interface FakeProject {
  readonly name: string;
  readonly root: string;
  readonly config?: string;
}

function workspaceOf(
  projects: readonly FakeProject[],
  trackedFiles: readonly string[],
): Workspace {
  return {
    projects: () => projects.map(({ name, root }) => ({ name, root })),
    trackedFiles: () => trackedFiles,
    readConfig: (path) =>
      projects.find(
        ({ root }) =>
          path === (root === '.' ? '' : `${root}/`) + 'stryker.config.json',
      )?.config,
  };
}

function configOf(mutate: readonly string[]): string {
  return JSON.stringify({ mutate });
}

function assertRefused(
  files: string,
  workspace: Workspace,
  ...named: readonly string[]
): void {
  const result = mutateShards(files, workspace);

  assert.ok(!result.ok, 'expected a refusal');
  named.forEach((name) => {
    assert.ok(result.reason.includes(name), `${result.reason} names ${name}`);
  });
}

test('with no files, every tracked file a pattern selects is a shard of its project', () => {
  const workspace = workspaceOf(
    [{ name: 'tooling', root: '.', config: configOf(['tools/*.ts']) }],
    ['README.md', 'tools/b.ts', 'tools/a.ts'],
  );

  assert.deepEqual(mutateShards('', workspace), {
    ok: true,
    shards: [
      { project: 'tooling', file: 'tools/a.ts' },
      { project: 'tooling', file: 'tools/b.ts' },
    ],
  });
});

test('a pattern with ! removes the files it matches', () => {
  const workspace = workspaceOf(
    [
      {
        name: 'tooling',
        root: '.',
        config: configOf(['tools/*.ts', '!tools/*.test.ts']),
      },
    ],
    ['tools/x.ts', 'tools/x.test.ts'],
  );

  assert.deepEqual(mutateShards('', workspace), {
    ok: true,
    shards: [{ project: 'tooling', file: 'tools/x.ts' }],
  });
});

test('a later pattern without ! adds back a file an earlier ! removed', () => {
  const workspace = workspaceOf(
    [
      {
        name: 'tooling',
        root: '.',
        config: configOf(['tools/*.ts', '!tools/*.test.ts', 'tools/x.test.ts']),
      },
    ],
    ['tools/x.test.ts', 'tools/y.test.ts'],
  );

  assert.deepEqual(mutateShards('', workspace), {
    ok: true,
    shards: [{ project: 'tooling', file: 'tools/x.test.ts' }],
  });
});

test("a project's config is stryker.config.json in its root folder", () => {
  const workspace = workspaceOf(
    [{ name: 'graph', root: 'packages/graph', config: configOf(['**/*.ts']) }],
    ['packages/graph/a.ts'],
  );

  assert.deepEqual(mutateShards('', workspace), {
    ok: true,
    shards: [{ project: 'graph', file: 'packages/graph/a.ts' }],
  });
});

test("a project's patterns select files relative to its root folder", () => {
  const workspace = workspaceOf(
    [{ name: 'graph', root: 'packages/graph', config: configOf(['src/*.ts']) }],
    ['packages/graph/src/a.ts', 'src/b.ts'],
  );

  assert.deepEqual(mutateShards('', workspace), {
    ok: true,
    shards: [{ project: 'graph', file: 'packages/graph/src/a.ts' }],
  });
});

test('the shards are sorted by project, then by file', () => {
  const workspace = workspaceOf(
    [
      { name: 'tooling', root: '.', config: configOf(['tools/*.ts']) },
      { name: 'graph', root: 'packages/graph', config: configOf(['*.ts']) },
    ],
    ['tools/a.ts', 'packages/graph/b.ts', 'packages/graph/a.ts'],
  );

  assert.deepEqual(mutateShards('', workspace), {
    ok: true,
    shards: [
      { project: 'graph', file: 'packages/graph/a.ts' },
      { project: 'graph', file: 'packages/graph/b.ts' },
      { project: 'tooling', file: 'tools/a.ts' },
    ],
  });
});

test('a pattern with a line range is refused, naming the pattern', () => {
  const workspace = workspaceOf(
    [
      {
        name: 'tooling',
        root: '.',
        config: configOf(['tools/*.ts', 'tools/a.ts:1-10']),
      },
    ],
    ['tools/a.ts'],
  );

  assertRefused('', workspace, 'tools/a.ts:1-10');
});

test('a pattern with a line and column range is refused, naming the pattern', () => {
  const workspace = workspaceOf(
    [{ name: 'tooling', root: '.', config: configOf(['tools/a.ts:1:2-3:4']) }],
    ['tools/a.ts'],
  );

  assertRefused('', workspace, 'tools/a.ts:1:2-3:4');
});

test('a project without a config is refused, naming the project and the config path', () => {
  const workspace = workspaceOf(
    [
      { name: 'tooling', root: '.', config: configOf(['tools/*.ts']) },
      { name: 'graph', root: 'packages/graph' },
    ],
    ['tools/a.ts'],
  );

  assertRefused('', workspace, 'graph', 'packages/graph/stryker.config.json');
});

test('a project whose config is not JSON is refused, naming the project and the config path', () => {
  const workspace = workspaceOf(
    [{ name: 'graph', root: 'packages/graph', config: '{ mutate: [' }],
    ['packages/graph/a.ts'],
  );

  assertRefused('', workspace, 'graph', 'packages/graph/stryker.config.json');
});

test('a project whose config has no mutate array is refused, naming the project and the config path', () => {
  const workspace = workspaceOf(
    [
      { name: 'tooling', root: '.', config: configOf(['tools/*.ts']) },
      { name: 'graph', root: 'packages/graph', config: '{}' },
    ],
    ['tools/a.ts'],
  );

  assertRefused('', workspace, 'graph', 'packages/graph/stryker.config.json');
});

test('a project whose mutate array holds a non-string is refused, naming the project and the config path', () => {
  const workspace = workspaceOf(
    [
      {
        name: 'tooling',
        root: '.',
        config: JSON.stringify({ mutate: ['tools/*.ts', 3] }),
      },
    ],
    ['tools/a.ts'],
  );

  assertRefused('', workspace, 'tooling', 'stryker.config.json');
});

test('a project whose config is JSON null is refused, naming the project and the config path', () => {
  const workspace = workspaceOf(
    [{ name: 'tooling', root: '.', config: 'null' }],
    ['tools/a.ts'],
  );

  assertRefused('', workspace, 'tooling', 'stryker.config.json');
});

test('with files, each file is a shard of the project whose patterns select it', () => {
  const workspace = workspaceOf(
    [
      { name: 'tooling', root: '.', config: configOf(['tools/*.ts']) },
      { name: 'graph', root: 'packages/graph', config: configOf(['src/*.ts']) },
    ],
    ['tools/a.ts', 'tools/b.ts', 'packages/graph/src/c.ts'],
  );

  assert.deepEqual(
    mutateShards('tools/b.ts packages/graph/src/c.ts', workspace),
    {
      ok: true,
      shards: [
        { project: 'graph', file: 'packages/graph/src/c.ts' },
        { project: 'tooling', file: 'tools/b.ts' },
      ],
    },
  );
});

test('a named file no project selects is refused, naming the file', () => {
  const workspace = workspaceOf(
    [{ name: 'tooling', root: '.', config: configOf(['tools/*.ts']) }],
    ['tools/a.ts', 'README.md'],
  );

  assertRefused('tools/a.ts README.md', workspace, 'README.md');
});

test('a named file that is not tracked is refused, naming the file', () => {
  const workspace = workspaceOf(
    [{ name: 'tooling', root: '.', config: configOf(['tools/*.ts']) }],
    ['tools/a.ts'],
  );

  assertRefused('tools/a.ts tools/typo.ts', workspace, 'tools/typo.ts');
});

test('a named file two projects select is refused, naming the file and both projects', () => {
  const workspace = workspaceOf(
    [
      { name: 'tooling', root: '.', config: configOf(['**/*.ts']) },
      { name: 'graph', root: 'packages/graph', config: configOf(['src/*.ts']) },
    ],
    ['packages/graph/src/c.ts'],
  );

  assertRefused(
    'packages/graph/src/c.ts',
    workspace,
    'packages/graph/src/c.ts',
    'tooling',
    'graph',
  );
});

test('a result with no shard is refused', () => {
  const workspace = workspaceOf(
    [{ name: 'tooling', root: '.', config: configOf(['tools/*.ts']) }],
    ['README.md'],
  );

  assertRefused('', workspace);
});

test('run as a command outside a workspace, it exits 1 with a reason on stderr and nothing on stdout', () => {
  const child = spawnSync(
    process.execPath,
    [join(import.meta.dirname, 'mutate-shards.ts')],
    { cwd: tempDir('shards-'), encoding: 'utf8' },
  );

  assert.equal(child.status, 1);
  assert.match(child.stderr, /mutate-shards: ./);
  assert.equal(child.stdout, '');
});

test('* in a pattern does not cross a folder', () => {
  const workspace = workspaceOf(
    [{ name: 'tooling', root: '.', config: configOf(['tools/*.ts']) }],
    ['tools/x.ts', 'tools/deep/y.ts'],
  );

  assert.deepEqual(mutateShards('', workspace), {
    ok: true,
    shards: [{ project: 'tooling', file: 'tools/x.ts' }],
  });
});
