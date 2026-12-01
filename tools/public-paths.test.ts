import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import {
  findDrivePaths,
  findHomePaths,
  main,
  placeholderAccounts,
} from './public-paths.ts';
import { tempDir } from './temp-dir.ts';

test('a text with no home-folder path yields no finding', () => {
  assert.deepEqual(findHomePaths('const x = 1;\nD:\\projects\\tools\n'), []);
});

// Fixtures are joined at run time so this file holds no path the check flags.
const windowsHome = (separator: string, account: string): string =>
  ['C:', 'Users', account].join(separator);
const masked = windowsHome('\\', '<account>');

test('a Windows home path is a finding with its line and its prefix up to the account', () => {
  const text = `first line\ncwd: ${windowsHome('\\', 'alice')}\\projects\\x\n`;

  assert.deepEqual(findHomePaths(text), [
    { line: 2, prefix: windowsHome('\\', 'alice') },
  ]);
});

test('a Windows home path with forward slashes is a finding', () => {
  assert.deepEqual(findHomePaths(`${windowsHome('/', 'alice')}/x`), [
    { line: 1, prefix: windowsHome('/', 'alice') },
  ]);
});

test('a JSON-escaped Windows home path with doubled backslashes is a finding', () => {
  const text = `{"cwd":"${windowsHome('\\\\', 'alice')}\\\\.tool"}`;

  assert.deepEqual(findHomePaths(text), [
    { line: 1, prefix: windowsHome('\\\\', 'alice') },
  ]);
});

test('a Windows home path is a finding in any letter case of Users', () => {
  const lowerCase = ['c:', 'users', 'alice'].join('\\');

  assert.deepEqual(findHomePaths(lowerCase), [{ line: 1, prefix: lowerCase }]);
});

const posixHome = (...segments: readonly string[]): string =>
  ['', ...segments].join('/');

test('a Git Bash home path on any drive is a finding', () => {
  const gitBash = posixHome('d', 'Users', 'alice');

  assert.deepEqual(findHomePaths(`cd ${gitBash}/x`), [
    { line: 1, prefix: gitBash },
  ]);
});

test('a Linux home path is a finding', () => {
  const linux = posixHome('home', 'alice');

  assert.deepEqual(findHomePaths(`ls ${linux}/x`), [
    { line: 1, prefix: linux },
  ]);
});

test('a home folder under a drive letter is a finding', () => {
  const driveHome = ['D:', 'home', 'alice'].join('\\');

  assert.deepEqual(findHomePaths(`${driveHome}\\x`), [
    { line: 1, prefix: driveHome },
  ]);
});

test('a macOS home path is a finding', () => {
  const macOs = posixHome('Users', 'alice');

  assert.deepEqual(findHomePaths(`open ${macOs}/x`), [
    { line: 1, prefix: macOs },
  ]);
});

test('an 8.3 short account segment is a finding', () => {
  const shortName = windowsHome('\\', 'ABCDEF~1');

  assert.deepEqual(findHomePaths(`${shortName}\\AppData`), [
    { line: 1, prefix: shortName },
  ]);
});

test('the account segment ends at a quote or punctuation', () => {
  const quoted = `['${windowsHome('\\\\', 'alice')}', "x"]`;

  assert.deepEqual(findHomePaths(quoted), [
    { line: 1, prefix: windowsHome('\\\\', 'alice') },
  ]);
});

test('a home-like folder inside a longer path or URL is not a finding', () => {
  const text = [
    `https://example.com/en${posixHome('home', 'alice')}/see`,
    `data${posixHome('users', 'alice')}/decks`,
    `x${windowsHome('\\', 'alice')}`,
  ].join('\n');

  assert.deepEqual(findHomePaths(text), []);
});

test('a placeholder account is allowed', () => {
  const text = placeholderAccounts
    .map((account) => `${windowsHome('\\', account)}\\x`)
    .join('\n');

  assert.deepEqual(findHomePaths(text), []);
});

// Lars, 2026-12-01: "no local path should be logged in committed items".
test('a drive-letter path outside the home folders is a finding with its line and drive', () => {
  const text = `ok\nsee ${['D:', 'projects', 'x'].join('\\')}\\y\n`;

  assert.deepEqual(findDrivePaths(text), [{ line: 2, prefix: 'D:\\' }]);
});

test('the home folders are not drive-path findings; the home-folder check has them', () => {
  const text = [
    ['C:', 'Users', 'alice'].join('\\'),
    ['D:', 'home', 'u'].join('/'),
  ].join('\n');

  assert.deepEqual(findDrivePaths(text), []);
});

test('the Windows system folders are findings unless allowed', () => {
  const text = ['C:', 'Windows', 'System32'].join('\\');

  assert.deepEqual(findDrivePaths(text), [{ line: 1, prefix: 'C:\\' }]);
});

// Lars, 2026-12-01: "For Windows-specific but machine-agnostic paths in project-agnostic skills and artifacts
// created by them, I will allow it."
test('allowed Windows system folders are not findings', () => {
  const text = [
    ['C:', 'Windows', 'System32'].join('\\\\'),
    ['C:', 'Program Files', 'PowerShell'].join('\\'),
    ['C:', 'Program Files (x86)', 'x'].join('\\'),
    ['C:', 'ProgramData', 'x'].join('\\'),
    `?? '${['C:', 'Program Files'].join('\\\\')}',`,
  ].join('\n');

  assert.deepEqual(findDrivePaths(text, { systemFolders: true }), []);
});

function git(cwd: string, ...args: readonly string[]): void {
  const child = spawnSync(
    'git',
    ['-c', 'user.name=test', '-c', 'user.email=test', ...args],
    { cwd, encoding: 'utf8' },
  );

  assert.equal(child.status, 0, child.stderr);
}

function repositoryWith(files: Readonly<Record<string, string>>): string {
  const dir = tempDir('public-paths-');

  git(dir, 'init', '--quiet');
  Object.entries(files).forEach(([path, content]) => {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), content);
  });
  git(dir, 'add', '--all');

  return dir;
}

function run(
  cwd: string,
  ...args: readonly string[]
): {
  readonly code: number;
  readonly lines: readonly string[];
  readonly errors?: readonly string[];
} {
  const lines: string[] = [];
  const errors: string[] = [];
  const code = main(
    args,
    cwd,
    (line) => lines.push(line),
    (line) => errors.push(line),
  );

  return errors.length === 0 ? { code, lines } : { code, lines, errors };
}

// The report line goes to public CI logs, so it masks the account it found.
test('a tracked file holding a home path is reported without its account and the scan exits 1', () => {
  const dir = repositoryWith({
    'notes/log.md': `ok\nran in ${windowsHome('\\', 'alice')}\\x\n`,
  });

  assert.deepEqual(run(dir), {
    code: 1,
    lines: [`notes/log.md:2: home-folder path ${masked}`],
  });
});

test('a drive path is reported by its drive outside test files, where fixtures need one', () => {
  const local = ['D:', 'projects', 'x'].join('\\');
  const dir = repositoryWith({
    'notes/log.md': `cwd ${local}\n`,
    'tools/x.test.ts': `const fixture = '${local}';\n`,
    'mod/.node-test/y.ts': `const fixture = '${local}';\n`,
  });

  assert.deepEqual(run(dir), {
    code: 1,
    lines: ['notes/log.md:1: local absolute path D:\\...'],
  });
});

test('a working file the local-paths filter names is scanned as the filter stores it', () => {
  const dir = repositoryWith({
    '.gitattributes': 'notes/ledger.jsonl filter=local-paths\n',
    'notes/ledger.jsonl': '{}\n',
    'notes/other.md': 'ok\n',
  });

  writeFileSync(
    join(dir, 'notes/ledger.jsonl'),
    `${JSON.stringify({ cwd: join(realpathSync.native(dir), 'tools') })}\n`,
  );

  assert.deepEqual(run(dir), { code: 0, lines: [] });
});

test('a Windows system folder is allowed in a skill and reported elsewhere', () => {
  const system = `'${['C:', 'Windows', 'System32'].join('\\\\')}'`;
  const dir = repositoryWith({
    '.claude/skills/control-x/scripts/a.ts': `const shell = ${system};\n`,
    'notes/b.md': `run ${system}\n`,
  });

  assert.deepEqual(run(dir), {
    code: 1,
    lines: ['notes/b.md:1: local absolute path C:\\...'],
  });
});

test('a binary file is skipped', () => {
  const dir = repositoryWith({
    'image.png': `\0${windowsHome('\\', 'alice')}`,
  });

  assert.deepEqual(run(dir), { code: 0, lines: [] });
});

test('a git failure exits 2 with one error line', () => {
  const { code, errors } = run(tempDir('public-paths-'));

  assert.equal(code, 2);
  assert.equal(errors?.length, 1);
  assert.match(errors[0] ?? '', /^public-paths: git ls-files -z failed: /);
});

test('--staged scans the staged version of each staged file only', () => {
  const leak = windowsHome('\\', 'alice');
  const dir = repositoryWith({ 'a.md': 'clean', 'b.md': leak });

  git(dir, 'commit', '--quiet', '--message', 'first');
  writeFileSync(join(dir, 'a.md'), `clean\n${leak}`);
  git(dir, 'add', 'a.md');
  writeFileSync(join(dir, 'a.md'), 'clean again');

  assert.deepEqual(run(dir, '--staged'), {
    code: 1,
    lines: [`a.md:2: home-folder path ${masked}`],
  });
});

test('--rev scans the tree of that commit', () => {
  const leak = windowsHome('\\', 'alice');
  const dir = repositoryWith({ 'a.md': leak, 'b.md': 'clean' });

  git(dir, 'commit', '--quiet', '--message', 'first');
  git(dir, 'tag', 'leaky');
  writeFileSync(join(dir, 'a.md'), 'clean');
  git(dir, 'commit', '--quiet', '--all', '--message', 'second');

  assert.deepEqual(run(dir, '--rev', 'leaky'), {
    code: 1,
    lines: [`a.md:1: home-folder path ${masked}`],
  });
});

test('an unknown argument exits 2 naming it', () => {
  const { code, lines, errors } = run(repositoryWith({}), '--bogus');

  assert.equal(code, 2);
  assert.deepEqual(lines, []);
  assert.match(errors?.join('\n') ?? '', /unknown argument: --bogus/);
});

test('a file in the sealed store folder is skipped', () => {
  const dir = repositoryWith({
    [['.oracle', 'entry', 'text.md'].join('/')]: windowsHome('\\', 'alice'),
  });

  assert.deepEqual(run(dir), { code: 0, lines: [] });
});
