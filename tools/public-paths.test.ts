import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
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

test('each placeholder account is allowed by name', () => {
  for (const account of ['u', 'Some', '<user>', 'user', 'runner', '...']) {
    assert.deepEqual(
      findHomePaths(`${windowsHome('\\', account)}\\x`),
      [],
      account,
    );
  }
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

test('a drive path whose first folder only ends in users or home is a finding', () => {
  assert.deepEqual(findDrivePaths(['D:', 'myusers', 'y'].join('\\')), [
    { line: 1, prefix: 'D:\\' },
  ]);
});

test('a system folder name further down a drive path, or written without its space, is no system folder', () => {
  const text = [
    ['C:', 'x', 'windows'].join('\\'),
    ['C:', 'ProgramFiles', 'x'].join('\\'),
  ].join('\n');

  assert.deepEqual(findDrivePaths(text, { systemFolders: true }), [
    { line: 1, prefix: 'C:\\' },
  ]);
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

interface Outcome {
  readonly code: number;
  readonly lines: readonly string[];
  readonly errors?: readonly string[];
}

function run(cwd: string, ...args: readonly string[]): Outcome {
  return runAt(undefined, cwd, ...args);
}

// As run, with a home folder of the test's own for the local-paths filter.
function runAt(
  home: string | undefined,
  cwd: string,
  ...args: readonly string[]
): Outcome {
  const lines: string[] = [];
  const errors: string[] = [];
  const write = (line: string): void => {
    lines.push(line);
  };
  const warn = (line: string): void => {
    errors.push(line);
  };
  const code =
    home === undefined
      ? main(args, cwd, write, warn)
      : main(args, cwd, write, warn, { env: {}, home });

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

const fakeHome = windowsHome('\\', 'alice');

// In git's order the paths `filter` and `local-paths` come one after the other, so in check-attr's output each
// name sits where an off-by-one reading of the fields would take it for a filtered path or its filter.
function filteredRepository(): string {
  return repositoryWith({
    '.gitattributes': 'notes/ledger.jsonl filter=local-paths\n',
    'notes/ledger.jsonl': `${fakeHome}\\x\n`,
    filter: `${fakeHome}\\x\n`,
    'local-paths': 'ok\n',
  });
}

test('only the working files the local-paths filter names are scanned as it stores them, whatever the files are called', () => {
  assert.deepEqual(runAt(fakeHome, filteredRepository()), {
    code: 1,
    lines: [`filter:1: home-folder path ${masked}`],
  });
});

test('--staged and --rev scan what git stores, without the local-paths filter', () => {
  const dir = filteredRepository();

  const both = {
    code: 1,
    lines: [
      `filter:1: home-folder path ${masked}`,
      `notes/ledger.jsonl:1: home-folder path ${masked}`,
    ],
  };

  assert.deepEqual(runAt(fakeHome, dir, '--staged'), both);

  git(dir, 'commit', '--quiet', '--message', 'first');

  assert.deepEqual(runAt(fakeHome, dir, '--rev', 'HEAD'), both);
});

test('a file named like a test only in its middle, and a .node-test folder at the root, are judged by the test-file rule', () => {
  const local = ['D:', 'projects', 'x'].join('\\');
  const dir = repositoryWith({
    'notes/a.test.ts.md': `cwd ${local}\n`,
    '.node-test/y.ts': `const fixture = '${local}';\n`,
  });

  assert.deepEqual(run(dir), {
    code: 1,
    lines: ['notes/a.test.ts.md:1: local absolute path D:\\...'],
  });
});

test('a staged file larger than a few hundred bytes is read whole', () => {
  const dir = repositoryWith({
    'a.md': `${'clean '.repeat(100)}\n${windowsHome('\\', 'alice')}\n`,
  });

  assert.deepEqual(run(dir, '--staged'), {
    code: 1,
    lines: [`a.md:2: home-folder path ${masked}`],
  });
});

// Larger than a pipe's buffer, so git is still writing when a small read limit would stop it.
test('a staged file of several mebibytes is read whole', () => {
  const lines = 1 << 20;
  const dir = repositoryWith({
    'a.md': `${'clean\n'.repeat(lines)}${windowsHome('\\', 'alice')}\n`,
  });

  assert.deepEqual(run(dir, '--staged'), {
    code: 1,
    lines: [`a.md:${String(lines + 1)}: home-folder path ${masked}`],
  });
});

test('a WSL path to a Windows home folder is a finding', () => {
  const wsl = posixHome('mnt', 'c', 'Users', 'alice');

  assert.deepEqual(findHomePaths(`cd ${wsl}/x`), [{ line: 1, prefix: wsl }]);
});

test('a WSL network path to a Linux home folder is a finding, with backslashes or forward slashes', () => {
  const backslashes = ['', '', 'wsl.localhost', 'Ubuntu', 'home', 'alice'].join(
    '\\',
  );
  const slashes = ['', '', 'wsl$', 'Ubuntu', 'home', 'alice'].join('/');

  assert.deepEqual(findHomePaths(`${backslashes}\\x\n${slashes}/x`), [
    { line: 1, prefix: backslashes },
    { line: 2, prefix: slashes },
  ]);
});

test('a placeholder account in a WSL path is allowed', () => {
  const text = [
    posixHome('mnt', 'c', 'Users', 'user'),
    ['', '', 'wsl.localhost', 'Ubuntu', 'home', 'runner'].join('\\'),
  ].join('\n');

  assert.deepEqual(findHomePaths(text), []);
});

test('a Git Bash drive path outside the home folders is a finding with its line and drive', () => {
  const text = `ok\ncd ${posixHome('d', 'projects', 'x')}\n`;

  assert.deepEqual(findDrivePaths(text), [{ line: 2, prefix: '/d/' }]);
});

test('a one-letter folder inside a URL, a longer path or a glob is no Git Bash drive path', () => {
  const text = [
    'https://example.com/a/b',
    'http://d/x',
    'packages/a/b',
    './a/b',
    '../a/b',
    '**/a/b',
    posixHome('mnt', 'c', 'projects'),
    'split(/a/)',
  ].join('\n');

  assert.deepEqual(findDrivePaths(text), []);
});

test('a Git Bash drive with the placeholder ... after it is no finding', () => {
  assert.deepEqual(findDrivePaths(`such as ${posixHome('d', '...')}`), []);
});

test('a Git Bash drive path into a home folder is left to the home-folder check', () => {
  assert.deepEqual(findDrivePaths(posixHome('c', 'Users', 'alice')), []);
});

test("a git failure names git's own trimmed error", () => {
  const { errors } = run(tempDir('public-paths-'));

  assert.match(
    errors?.[0] ?? '',
    /^public-paths: git ls-files -z failed: fatal: not a git repository[^\n]*$/,
  );
});

test('an option with the wrong number of values is refused with the whole usage', () => {
  const dir = repositoryWith({ 'a.md': 'clean' });
  const usage =
    'usage: node tools/public-paths.ts [--staged | --rev <commit> | --inputs]';

  for (const args of [['--staged', 'x'], ['--rev'], ['--rev', 'a', 'b']]) {
    assert.deepEqual(
      run(dir, ...args),
      {
        code: 2,
        lines: [],
        errors: [`public-paths: unknown argument: ${args.join(' ')}; ${usage}`],
      },
      args.join(' '),
    );
  }
});

function runCommand(cwd: string, ...args: readonly string[]) {
  return spawnSync(
    process.execPath,
    [join(import.meta.dirname, 'public-paths.ts'), ...args],
    { cwd, encoding: 'utf8' },
  );
}

test('run as a command, it prints each finding on stdout and exits 1', () => {
  const child = runCommand(
    repositoryWith({ 'a.md': windowsHome('\\', 'alice') }),
  );

  assert.equal(child.status, 1);
  assert.equal(child.stdout, `a.md:1: home-folder path ${masked}\n`);
  assert.equal(child.stderr, '');
});

test('run as a command with an unknown argument, it prints the refusal on stderr and exits 2', () => {
  const child = runCommand(repositoryWith({}), '--bogus');

  assert.equal(child.status, 2);
  assert.equal(child.stdout, '');
  assert.equal(
    child.stderr,
    'public-paths: unknown argument: --bogus; usage: node tools/public-paths.ts [--staged | --rev <commit> | --inputs]\n',
  );
});

test('imported as a module, it runs no scan', () => {
  const runner = join(tempDir('public-paths-runner-'), 'run.ts');
  writeFileSync(
    runner,
    `import ${JSON.stringify(pathToFileURL(join(import.meta.dirname, 'public-paths.ts')).href)};\n`,
  );

  const child = spawnSync(process.execPath, [runner, '--bogus'], {
    encoding: 'utf8',
  });

  assert.equal(child.status, 0);
  assert.equal(child.stdout, '');
  assert.equal(child.stderr, '');
});

test('a file in the sealed store folder is skipped', () => {
  const dir = repositoryWith({
    [['.oracle', 'entry', 'text.md'].join('/')]: windowsHome('\\', 'alice'),
  });

  assert.deepEqual(run(dir), { code: 0, lines: [] });
});

function inputsDigest(
  cwd: string,
  env: Readonly<Record<string, string | undefined>>,
  home: string,
): Outcome {
  const lines: string[] = [];
  const code = main(
    ['--inputs'],
    cwd,
    (line) => {
      lines.push(line);
    },
    (line) => {
      lines.push(`warn: ${line}`);
    },
    { env, home },
  );

  return { code, lines };
}

test('--inputs prints one digest of what the scan reads outside the tracked files, which follows the worktree root variable, the home folder and the placement receipts', () => {
  const dir = repositoryWith({ 'a.md': 'ok\n' });
  const home = tempDir('home-');
  const before = inputsDigest(dir, {}, home);

  assert.equal(before.code, 0);
  assert.match(before.lines.join('\n'), /^[0-9a-f]{64}$/);
  assert.deepEqual(inputsDigest(dir, {}, home), before);
  assert.notDeepEqual(
    inputsDigest(dir, { GSD_PATH_WORKTREE_ROOT: tempDir('worktrees-') }, home),
    before,
  );
  assert.notDeepEqual(inputsDigest(dir, {}, tempDir('home-')), before);

  const receipts = join(dir, '.git', 'gsd-path', 'workspaces');
  mkdirSync(receipts, { recursive: true });
  writeFileSync(
    join(receipts, 'w.json'),
    JSON.stringify({ root: tempDir('workspace-') }),
  );

  assert.notDeepEqual(inputsDigest(dir, {}, home), before);
});

test('--staged and --rev scan a file deleted in the working tree from what git stores', () => {
  const dir = repositoryWith({ 'a.md': windowsHome('\\', 'alice') });
  const finding = {
    code: 1,
    lines: [`a.md:1: home-folder path ${masked}`],
  };

  rmSync(join(dir, 'a.md'));

  assert.deepEqual(run(dir, '--staged'), finding);

  git(dir, 'commit', '--quiet', '--message', 'first');

  assert.deepEqual(run(dir, '--rev', 'HEAD'), finding);
});

test('--inputs with a further argument is refused with the whole usage, and nothing is printed', () => {
  assert.deepEqual(run(repositoryWith({}), '--inputs', 'x'), {
    code: 2,
    lines: [],
    errors: [
      'public-paths: unknown argument: --inputs x; usage: node tools/public-paths.ts [--staged | --rev <commit> | --inputs]',
    ],
  });
});

test('a tracked file deleted in the working tree and not staged is skipped, and the other files are still scanned', () => {
  const dir = repositoryWith({
    'gone.md': 'ok\n',
    'notes/log.md': `ran in ${windowsHome('\\', 'alice')}\\x\n`,
  });
  rmSync(join(dir, 'gone.md'));

  assert.deepEqual(run(dir), {
    code: 1,
    lines: [`notes/log.md:1: home-folder path ${masked}`],
  });
});
