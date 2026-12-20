import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import {
  checkModTypes,
  engineTypesDigest,
  snapshotVersion,
  typesDigest,
} from './mod-types-hash.ts';
import { tempDir } from './temp-dir.ts';

const v1 = '// Written by Claude Code 1.0.0.\n';

function modsWith(files: Readonly<Record<string, string>>): string {
  const dir = tempDir('mod-types-');

  for (const [path, text] of Object.entries(files)) {
    const file = join(dir, ...path.split('/'));
    mkdirSync(join(file, '..'), { recursive: true });
    writeFileSync(file, text);
  }

  return dir;
}

test('a snapshot without a well-formed version line fails the check', () => {
  const mods = modsWith({
    'types-snapshot/claude-code/index.d.ts': '// Written by Claude Code\n',
  });

  assert.throws(
    () => checkModTypes(mods),
    /\.claude\/mods\/types-snapshot\/claude-code\/index\.d\.ts has no version line/,
  );
});

test('a mod whose engine-written types differ from the snapshot fails the check, naming the file', () => {
  const mods = modsWith({
    'types-snapshot/claude-code/index.d.ts': `${v1}// one`,
    'guard/.claude-plugin/types/claude-code/index.d.ts': `${v1}// two`,
  });

  assert.throws(
    () => checkModTypes(mods),
    /^Error: \.claude\/mods\/guard\/\.claude-plugin\/types\/claude-code\/index\.d\.ts differs from \.claude\/mods\/types-snapshot\/claude-code\/index\.d\.ts/,
  );
});

test('a mod whose engine-written types lack a snapshot file fails the check, naming the file', () => {
  const mods = modsWith({
    'types-snapshot/claude-code/index.d.ts': v1,
    'types-snapshot/claude-code-tools/index.d.ts': v1,
    'guard/.claude-plugin/types/claude-code/index.d.ts': v1,
  });

  assert.throws(
    () => checkModTypes(mods),
    /^Error: \.claude\/mods\/guard\/\.claude-plugin\/types\/claude-code-tools\/index\.d\.ts is missing/,
  );
});

test('a mod whose engine-written types come from another Claude Code version is skipped with a note', () => {
  const mods = modsWith({
    'types-snapshot/claude-code/index.d.ts': `${v1}// one`,
    'guard/.claude-plugin/types/claude-code/index.d.ts':
      '// Written by Claude Code 0.9.0.\n// two',
  });

  assert.deepEqual(checkModTypes(mods), [
    'skipped .claude/mods/guard/.claude-plugin/types: written by Claude Code 0.9.0, the snapshot by 1.0.0',
  ]);
});

test('a mod whose engine-written types have no version line is compared, not skipped', () => {
  const mods = modsWith({
    'types-snapshot/claude-code/index.d.ts': `${v1}// one`,
    'guard/.claude-plugin/types/claude-code/index.d.ts': '// two',
  });

  assert.throws(
    () => checkModTypes(mods),
    /^Error: \.claude\/mods\/guard\/\.claude-plugin\/types\/claude-code\/index\.d\.ts differs from/,
  );
});

test('a mod matching the snapshot passes, and engine files the snapshot leaves out do not count', () => {
  const mods = modsWith({
    'types-snapshot/claude-code/index.d.ts': v1,
    'guard/.claude-plugin/types/claude-code/index.d.ts': v1,
    'guard/.claude-plugin/types/claude-code-mcp/index.d.ts': '// session tools',
  });

  assert.deepEqual(checkModTypes(mods), []);
});

test('an entry of the snapshot that is neither a file nor a folder does not count', () => {
  const mods = modsWith({
    'types-snapshot/claude-code/index.d.ts': v1,
    'guard/.claude-plugin/types/claude-code/index.d.ts': v1,
  });
  symlinkSync(
    join(mods, 'guard'),
    join(mods, 'types-snapshot', 'link'),
    'junction',
  );

  assert.deepEqual(checkModTypes(mods), []);
});

test('a mod whose engine-written types lack the version file fails the check as missing it', () => {
  const mods = modsWith({
    'types-snapshot/claude-code/index.d.ts': v1,
    'guard/.claude-plugin/types/claude-code-tools/index.d.ts': v1,
  });

  assert.throws(
    () => checkModTypes(mods),
    /^Error: \.claude\/mods\/guard\/\.claude-plugin\/types\/claude-code\/index\.d\.ts is missing/,
  );
});

test('a version line with text before or after it is not well formed', () => {
  for (const line of [
    'x// Written by Claude Code 1.0.0.',
    '// Written by Claude Code 1.0.0.x',
  ]) {
    const mods = modsWith({ 'types-snapshot/claude-code/index.d.ts': line });

    assert.throws(() => snapshotVersion(mods), /has no version line/, line);
  }
});

test('each part of the version may have several digits', () => {
  const mods = modsWith({
    'types-snapshot/claude-code/index.d.ts':
      '// Written by Claude Code 10.11.12.\n',
  });

  assert.equal(snapshotVersion(mods), '10.11.12');
});

function runCommand(argument: string) {
  return spawnSync(
    process.execPath,
    [join(import.meta.dirname, 'mod-types-hash.ts'), argument],
    { encoding: 'utf8' },
  );
}

test('run as a command with --version, it prints the committed snapshot version', () => {
  const run = runCommand('--version');

  assert.equal(run.status, 0);
  assert.match(run.stdout, /^\d+\.\d+\.\d+\n$/);
});

test('the engine-types digest is the same for the same engine files and changes with any of their names or contents', () => {
  const files = {
    'types-snapshot/claude-code/index.d.ts': v1,
    'guard/.claude-plugin/types/claude-code/index.d.ts': `${v1}// one`,
  };
  const digest = engineTypesDigest(modsWith(files));

  assert.match(digest, /^[0-9a-f]{64}$/);
  assert.equal(engineTypesDigest(modsWith(files)), digest);
  assert.notEqual(
    engineTypesDigest(
      modsWith({
        ...files,
        'guard/.claude-plugin/types/claude-code/index.d.ts': `${v1}// two`,
      }),
    ),
    digest,
  );
  assert.notEqual(
    engineTypesDigest(
      modsWith({
        ...files,
        'scrub/.claude-plugin/types/claude-code/index.d.ts': `${v1}// one`,
      }),
    ),
    digest,
  );
  assert.equal(
    engineTypesDigest(
      modsWith({
        ...files,
        'types-snapshot/claude-code/index.d.ts': `${v1}// tracked`,
      }),
    ),
    digest,
  );
});

test('the engine-types digest hashes each file as its repository path, a NUL, its byte length, a NUL and its bytes, in path order', () => {
  const tools =
    '.claude/mods/guard/.claude-plugin/types/claude-code-tools/index.d.ts';
  const code = '.claude/mods/guard/.claude-plugin/types/claude-code/index.d.ts';
  const expected = createHash('sha256');
  // `-` sorts before `/`, so the tools file comes first, although a listing names its folder second.
  const inPathOrder: readonly (readonly [string, string])[] = [
    [tools, 'tools'],
    [code, 'code!'],
  ];

  for (const [name, content] of inPathOrder) {
    expected.update(`${name}\0${String(content.length)}\0`);
    expected.update(content);
  }

  assert.equal(
    engineTypesDigest(
      modsWith({
        'types-snapshot/claude-code/index.d.ts': v1,
        'guard/.claude-plugin/types/claude-code/index.d.ts': 'code!',
        'guard/.claude-plugin/types/claude-code-tools/index.d.ts': 'tools',
      }),
    ),
    expected.digest('hex'),
  );
});

test('the types digest of the same files is the same whatever order they are found in', () => {
  const dir = tempDir('mod-types-');
  const files = ['a', 'b', 'c'].map((name) => {
    const file = join(dir, name);
    writeFileSync(file, name);

    return { name: `.claude/mods/${name}`, file };
  });

  assert.equal(typesDigest(files.toReversed()), typesDigest(files));
});

test('run as a command with --digest, it prints the engine-types digest of the repository', () => {
  const tool = toolIn({
    'types-snapshot/claude-code/index.d.ts': v1,
    'guard/.claude-plugin/types/claude-code/index.d.ts': v1,
  });

  const run = spawnSync(process.execPath, [tool, '--digest'], {
    encoding: 'utf8',
  });

  assert.equal(run.status, 0, run.stderr);
  assert.equal(
    run.stdout,
    `${engineTypesDigest(join(tool, '..', '..', '.claude', 'mods'))}\n`,
  );
});

test('run as a command with an unknown argument, it fails naming the argument', () => {
  const run = runCommand('--bogus');

  assert.notEqual(run.status, 0);
  assert.match(run.stderr, /unknown argument: --bogus/);
});

// A copy of the tool in a repository of its own, so the check runs on mods the test writes.
function toolIn(files: Readonly<Record<string, string>>): string {
  const repo = tempDir('mod-types-repo-');
  const tool = join(repo, 'tools', 'mod-types-hash.ts');

  for (const [path, text] of Object.entries(files)) {
    const file = join(repo, '.claude', 'mods', ...path.split('/'));
    mkdirSync(join(file, '..'), { recursive: true });
    writeFileSync(file, text);
  }

  mkdirSync(join(repo, 'tools'));
  writeFileSync(
    tool,
    readFileSync(join(import.meta.dirname, 'mod-types-hash.ts')),
  );

  return tool;
}

test('run as a command without arguments, it checks the mods and prints each note on stdout', () => {
  const tool = toolIn({
    'types-snapshot/claude-code/index.d.ts': v1,
    'guard/.claude-plugin/types/claude-code/index.d.ts':
      '// Written by Claude Code 0.9.0.\n',
  });

  const run = spawnSync(process.execPath, [tool], { encoding: 'utf8' });

  assert.equal(run.status, 0);
  assert.equal(
    run.stdout,
    'skipped .claude/mods/guard/.claude-plugin/types: written by Claude Code 0.9.0, the snapshot by 1.0.0\n',
  );
  assert.equal(run.stderr, '');
});

test('imported where Node.js has no script path, it runs no command', () => {
  const module = new URL('mod-types-hash.ts', import.meta.url).href;
  const run = spawnSync(
    process.execPath,
    ['--input-type=module', '--eval', `import ${JSON.stringify(module)};`],
    { encoding: 'utf8' },
  );

  assert.equal(run.status, 0, run.stderr);
  assert.equal(run.stdout, '');
});

test('imported as a module, it runs no command', () => {
  const runner = join(tempDir('mod-types-runner-'), 'run.ts');
  writeFileSync(
    runner,
    `import ${JSON.stringify(pathToFileURL(join(import.meta.dirname, 'mod-types-hash.ts')).href)};\n`,
  );

  const run = spawnSync(process.execPath, [runner, '--bogus'], {
    encoding: 'utf8',
  });

  assert.equal(run.status, 0);
  assert.equal(run.stdout, '');
  assert.equal(run.stderr, '');
});
