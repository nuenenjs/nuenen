import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { checkModTypes } from './mod-types-hash.ts';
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

test('run as a command with an unknown argument, it fails naming the argument', () => {
  const run = runCommand('--bogus');

  assert.notEqual(run.status, 0);
  assert.match(run.stderr, /unknown argument: --bogus/);
});
