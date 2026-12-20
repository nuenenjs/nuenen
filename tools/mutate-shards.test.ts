import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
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
  assert.match(
    child.stderr,
    /^mutate-shards: ls-files -z failed: fatal: not a git repository[^\n]*\S\n$/,
  );
  assert.equal(child.stdout, '');
});

test('projects already in name order stay in that order', () => {
  const workspace = workspaceOf(
    [
      { name: 'graph', root: 'packages/graph', config: configOf(['*.ts']) },
      { name: 'tooling', root: '.', config: configOf(['tools/*.ts']) },
    ],
    ['tools/a.ts', 'packages/graph/a.ts'],
  );

  assert.deepEqual(mutateShards('', workspace), {
    ok: true,
    shards: [
      { project: 'graph', file: 'packages/graph/a.ts' },
      { project: 'tooling', file: 'tools/a.ts' },
    ],
  });
});

test('a named file two projects select is refused with both projects joined by and', () => {
  const workspace = workspaceOf(
    [
      { name: 'tooling', root: '.', config: configOf(['**/*.ts']) },
      { name: 'graph', root: 'packages/graph', config: configOf(['src/*.ts']) },
    ],
    ['packages/graph/src/c.ts'],
  );

  assert.deepEqual(mutateShards('packages/graph/src/c.ts', workspace), {
    ok: false,
    reason:
      'The StrykerJS configs of graph and tooling both select packages/graph/src/c.ts.',
  });
});

test('a result with no shard is refused with its reason', () => {
  const workspace = workspaceOf(
    [{ name: 'tooling', root: '.', config: configOf(['tools/*.ts']) }],
    ['README.md'],
  );

  assert.deepEqual(mutateShards('', workspace), {
    ok: false,
    reason: 'No project has a file to mutate.',
  });
});

test('a line range with numbers of more than one digit is refused', () => {
  for (const pattern of ['tools/a.ts:10-20', 'tools/a.ts:1:2-3:45']) {
    const workspace = workspaceOf(
      [{ name: 'tooling', root: '.', config: configOf([pattern]) }],
      ['tools/a.ts'],
    );

    assert.deepEqual(
      mutateShards('', workspace),
      {
        ok: false,
        reason: `The pattern ${pattern} has a line range, which a shard of one whole file cannot keep.`,
      },
      pattern,
    );
  }
});

test('a pattern with a colon and a dash that is no line range at its end is kept', () => {
  for (const pattern of ['tools/v:1-2/*.ts', 'tools/v:1:x-2']) {
    const workspace = workspaceOf(
      [
        {
          name: 'tooling',
          root: '.',
          config: configOf(['tools/*.ts', pattern]),
        },
      ],
      ['tools/a.ts'],
    );

    assert.deepEqual(
      mutateShards('', workspace),
      { ok: true, shards: [{ project: 'tooling', file: 'tools/a.ts' }] },
      pattern,
    );
  }
});

test('a project without a config is refused as having no config', () => {
  const workspace = workspaceOf(
    [{ name: 'graph', root: 'packages/graph' }],
    ['packages/graph/a.ts'],
  );

  assert.deepEqual(mutateShards('', workspace), {
    ok: false,
    reason:
      'The project graph has no StrykerJS config at packages/graph/stryker.config.json.',
  });
});

test('a project whose config is a JSON number is refused as invalid', () => {
  const workspace = workspaceOf(
    [{ name: 'tooling', root: '.', config: '3' }],
    ['tools/a.ts'],
  );

  assert.deepEqual(mutateShards('', workspace), {
    ok: false,
    reason:
      'The project tooling has an invalid StrykerJS config at stryker.config.json.',
  });
});

// A git repository with the given files staged and a stand-in for Nx at the path the command starts, which prints
// the JSON answer recorded for its arguments, or fails for arguments it has no answer for.
function commandWorkspace(
  files: Readonly<Record<string, string>>,
  answers: Readonly<Record<string, unknown>>,
): string {
  const dir = realpathSync.native(tempDir('shards-cli-'));
  const nx = join(dir, 'node_modules', 'nx', 'dist', 'bin');

  mkdirSync(nx, { recursive: true });
  writeFileSync(
    join(nx, 'nx.js'),
    [
      "const { readFileSync } = require('node:fs');",
      "const key = process.argv.slice(2).join(' ');",
      "const answers = JSON.parse(readFileSync('nx-answers.json', 'utf8'));",
      'if (Object.hasOwn(answers, key)) {',
      '  process.stdout.write(JSON.stringify(answers[key]));',
      '} else {',
      '  process.stderr.write(`no answer for ${key}\\n`);',
      '  process.exitCode = 1;',
      '}',
      '',
    ].join('\n'),
  );
  writeFileSync(join(dir, 'nx-answers.json'), JSON.stringify(answers));

  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), content);
  }

  for (const args of [
    ['init', '--quiet'],
    ['add', ...Object.keys(files)],
  ]) {
    const child = spawnSync('git', args, { cwd: dir, encoding: 'utf8' });

    assert.equal(child.status, 0, child.stderr);
  }

  return dir;
}

function runCommand(
  cwd: string,
  ...args: readonly string[]
): { status: number | null; stdout: string; stderr: string } {
  const child = spawnSync(
    process.execPath,
    [join(import.meta.dirname, 'mutate-shards.ts'), ...args],
    { cwd, encoding: 'utf8' },
  );

  return { status: child.status, stdout: child.stdout, stderr: child.stderr };
}

const withoutGraphConfig = {
  'stryker.config.json': configOf(['tools/*.ts']),
  'tools/alpha-with-a-long-name.ts': '',
  'tools/beta.ts': '',
  'README.md': '',
  'packages/graph/src/c.ts': '',
};

const twoProjects = {
  ...withoutGraphConfig,
  'packages/graph/stryker.config.json': configOf(['src/*.ts']),
};

const twoProjectAnswers = {
  'show projects --with-target mutate --json': ['tooling', 'graph'],
  'show project tooling --json': { root: '.', name: 'tooling' },
  'show project graph --json': { root: 'packages/graph', name: 'graph' },
};

test('run as a command in a workspace, it prints the shards of every project as JSON', () => {
  assert.deepEqual(
    runCommand(commandWorkspace(twoProjects, twoProjectAnswers)),
    {
      status: 0,
      stdout: `${JSON.stringify([
        { project: 'graph', file: 'packages/graph/src/c.ts' },
        { project: 'tooling', file: 'tools/alpha-with-a-long-name.ts' },
        { project: 'tooling', file: 'tools/beta.ts' },
      ])}\n`,
      stderr: '',
    },
  );
});

test('run as a command with files, it prints only the shards of those files', () => {
  assert.deepEqual(
    runCommand(
      commandWorkspace(twoProjects, twoProjectAnswers),
      'tools/beta.ts',
    ),
    {
      status: 0,
      stdout: `${JSON.stringify([{ project: 'tooling', file: 'tools/beta.ts' }])}\n`,
      stderr: '',
    },
  );
});

test('run as a command, a refusal goes to stderr with exit 1', () => {
  assert.deepEqual(
    runCommand(commandWorkspace(withoutGraphConfig, twoProjectAnswers)),
    {
      status: 1,
      stdout: '',
      stderr:
        'mutate-shards: The project graph has no StrykerJS config at packages/graph/stryker.config.json.\n',
    },
  );
});

test('run as a command, a config it cannot read for another reason than its absence stops it', () => {
  const dir = commandWorkspace(withoutGraphConfig, twoProjectAnswers);

  mkdirSync(join(dir, 'packages', 'graph', 'stryker.config.json'));

  assert.deepEqual(runCommand(dir), {
    status: 1,
    stdout: '',
    stderr: 'mutate-shards: EISDIR: illegal operation on a directory, read\n',
  });
});

test('run as a command, a project list from Nx that holds a non-name stops it', () => {
  assert.deepEqual(
    runCommand(
      commandWorkspace(twoProjects, {
        ...twoProjectAnswers,
        'show projects --with-target mutate --json': ['tooling', 3],
      }),
    ),
    {
      status: 1,
      stdout: '',
      stderr:
        'mutate-shards: nx show projects did not print a JSON array of names.\n',
    },
  );
});

test('run as a command, a project from Nx without a string root stops it', () => {
  for (const project of [null, 'x', {}, { root: 3 }]) {
    assert.deepEqual(
      runCommand(
        commandWorkspace(twoProjects, {
          ...twoProjectAnswers,
          'show project tooling --json': project,
        }),
      ),
      {
        status: 1,
        stdout: '',
        stderr: 'mutate-shards: nx show project tooling printed no root.\n',
      },
      JSON.stringify(project),
    );
  }
});

test('run as a command, a pattern that selects everything selects no empty file name', () => {
  assert.deepEqual(
    runCommand(
      commandWorkspace(
        { 'stryker.config.json': configOf(['**']), 'a.ts': '' },
        {
          'show projects --with-target mutate --json': ['tooling'],
          'show project tooling --json': { root: '.' },
        },
      ),
    ),
    {
      status: 0,
      stdout: `${JSON.stringify([
        { project: 'tooling', file: 'a.ts' },
        { project: 'tooling', file: 'stryker.config.json' },
      ])}\n`,
      stderr: '',
    },
  );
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
