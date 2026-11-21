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

test('the hash changes when a type file changes, and not otherwise', () => {
  const before = modsWith({
    'guard/.claude-plugin/types/claude-code/index.d.ts': '// Written by 1',
  });
  const same = modsWith({
    'guard/.claude-plugin/types/claude-code/index.d.ts': '// Written by 1',
  });
  const after = modsWith({
    'guard/.claude-plugin/types/claude-code/index.d.ts': '// Written by 2',
  });

  assert.equal(modTypesHash(before), modTypesHash(same));
  assert.notEqual(modTypesHash(before), modTypesHash(after));
});

test('the hash covers every mod, and a file moved to another mod changes it', () => {
  const one = modsWith({ 'a/.claude-plugin/types/x.d.ts': 'same' });
  const other = modsWith({ 'b/.claude-plugin/types/x.d.ts': 'same' });

  assert.notEqual(modTypesHash(one), modTypesHash(other));
});

test('files outside a mod types folder do not count', () => {
  const plain = modsWith({ 'a/.claude-plugin/types/x.d.ts': 'same' });
  const withHooks = modsWith({
    'a/.claude-plugin/types/x.d.ts': 'same',
    'a/hooks/register.ts': 'code',
  });

  assert.equal(modTypesHash(plain), modTypesHash(withHooks));
});

test('mods with no types yet hash to a fixed value, distinct from any types', () => {
  const none = modsWith({ 'a/hooks/register.ts': 'code' });

  assert.equal(modTypesHash(none), 'none');
  assert.notEqual(
    modTypesHash(modsWith({ 'a/.claude-plugin/types/x.d.ts': '' })),
    'none',
  );
});

test('run as a command, it prints one line for the repository mods', () => {
  const run = spawnSync(
    process.execPath,
    [join(import.meta.dirname, 'mod-types-hash.ts')],
    { encoding: 'utf8' },
  );

  assert.equal(run.status, 0);
  assert.match(run.stdout, /^(?:none|[0-9a-f]{64})\n$/);
});
