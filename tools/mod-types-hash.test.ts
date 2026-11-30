import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { modTypesHash } from './mod-types-hash.ts';
import { tempDir } from './temp-dir.ts';

function modsWith(files: Readonly<Record<string, string>>): string {
  const dir = tempDir('mod-types-');

  for (const [path, text] of Object.entries(files)) {
    const file = join(dir, ...path.split('/'));
    mkdirSync(join(file, '..'), { recursive: true });
    writeFileSync(file, text);
  }

  return dir;
}

test('the hash follows the snapshot when no mod has engine-written types', () => {
  const before = modsWith({
    'types-snapshot/claude-code/index.d.ts': '// Written by 1',
  });
  const same = modsWith({
    'types-snapshot/claude-code/index.d.ts': '// Written by 1',
  });
  const after = modsWith({
    'types-snapshot/claude-code/index.d.ts': '// Written by 2',
  });

  assert.equal(modTypesHash(before), modTypesHash(same));
  assert.notEqual(modTypesHash(before), modTypesHash(after));
});

test('a mod whose engine-written types differ from the snapshot fails the check, naming the file', () => {
  const mods = modsWith({
    'types-snapshot/claude-code/index.d.ts': '// Written by 1',
    'guard/.claude-plugin/types/claude-code/index.d.ts': '// Written by 2',
  });

  assert.throws(() => modTypesHash(mods), /guard.*claude-code\/index\.d\.ts/);
});

test('a mod whose engine-written types lack a snapshot file fails the check, naming the file', () => {
  const mods = modsWith({
    'types-snapshot/claude-code/index.d.ts': '// Written by 1',
    'types-snapshot/claude-code-tools/index.d.ts': '// Written by 1',
    'guard/.claude-plugin/types/claude-code/index.d.ts': '// Written by 1',
  });

  assert.throws(
    () => modTypesHash(mods),
    /guard\/\.claude-plugin\/types\/claude-code-tools\/index\.d\.ts differs/,
  );
});

test('a mod matching the snapshot passes, and engine files the snapshot leaves out do not count', () => {
  const snapshotOnly = modsWith({
    'types-snapshot/claude-code/index.d.ts': '// Written by 1',
  });
  const matching = modsWith({
    'types-snapshot/claude-code/index.d.ts': '// Written by 1',
    'guard/.claude-plugin/types/claude-code/index.d.ts': '// Written by 1',
    'guard/.claude-plugin/types/claude-code-mcp/index.d.ts': '// session tools',
  });

  assert.equal(modTypesHash(matching), modTypesHash(snapshotOnly));
});

test('run as a command, it prints one line for the repository mods', () => {
  const run = spawnSync(
    process.execPath,
    [join(import.meta.dirname, 'mod-types-hash.ts')],
    { encoding: 'utf8' },
  );

  assert.equal(run.status, 0);
  assert.match(run.stdout, /^[0-9a-f]{64}\n$/);
});
