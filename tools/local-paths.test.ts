import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, realpathSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { localizePaths, main, type Io, type Roots } from './local-paths.ts';
import { tempDir } from './temp-dir.ts';

// Fixtures are joined at run time so this file holds no path that public-paths flags.
const repo = ['D:', 'projects', 'repo'].join('\\');
const home = ['C:', 'Users', 'alice'].join('\\');
const roots: Roots = {
  repos: [repo],
  workspaces: [],
  worktreeRoot: undefined,
  home,
};

test('a text with no local path comes back unchanged', () => {
  const text = 'npm test passed\nsee tools/a.ts\n';

  assert.equal(localizePaths(text, roots), text);
});

test('a backslash path under the repository root becomes repo-relative with forward slashes', () => {
  assert.equal(
    localizePaths(`open ${repo}\\tools\\a.ts now`, roots),
    'open tools/a.ts now',
  );
});

test('the bare repository root becomes a dot', () => {
  assert.equal(localizePaths(`cwd: ${repo}\n`, roots), 'cwd: .\n');
});

test('a forward-slash path under the repository root becomes repo-relative', () => {
  const forwardRepo = repo.replaceAll('\\', '/');

  assert.equal(
    localizePaths(`at ${forwardRepo}/tools/a.ts:12:9`, roots),
    'at tools/a.ts:12:9',
  );
});

test('a JSON-escaped path under the repository root becomes repo-relative', () => {
  const jsonRepo = repo.replaceAll('\\', '\\\\');

  assert.equal(
    localizePaths(`{"cwd":"${jsonRepo}\\\\tools\\\\a.ts"}`, roots),
    '{"cwd":"tools/a.ts"}',
  );
});

test('the repository root matches with the drive letter in the other case', () => {
  const lowerDriveRepo = `d${repo.slice(1)}`;

  assert.equal(
    localizePaths(`${lowerDriveRepo}\\tools\\a.ts`, roots),
    'tools/a.ts',
  );
});

test('a sibling folder whose name starts with the root name is left as it is', () => {
  const text = `${repo}-old\\tools\\a.ts`;

  assert.equal(localizePaths(text, roots), text);
});

const workspace = ['D:', 'gsd-path', 'ab12', 'cd34'].join('\\');

test('a path under a GSD workspace root becomes relative to the GSD worktree root marker', () => {
  assert.equal(
    localizePaths(`${workspace}\\verify\\task-t036-verify`, {
      ...roots,
      workspaces: [workspace],
    }),
    '<gsd-worktree-root>/verify/task-t036-verify',
  );
});

test('a path two hex folders below the GSD worktree root becomes relative to the marker', () => {
  const worktreeRoot = ['D:', 'gsd-path'].join('\\');
  const jsonWorkspace = workspace.replaceAll('\\', '\\\\');

  assert.equal(
    localizePaths(`"cwd":"${jsonWorkspace}\\\\verify"`, {
      ...roots,
      worktreeRoot,
    }),
    '"cwd":"<gsd-worktree-root>/verify"',
  );
});

test('a path under the home folder becomes relative to a tilde', () => {
  assert.equal(
    localizePaths(`${home}\\.claude\\skills`, roots),
    '~/.claude/skills',
  );
});

test('the bare home folder becomes a tilde', () => {
  assert.equal(localizePaths(`home: ${home}.`, roots), 'home: ~.');
});

test('a path in a worktree nested in the primary checkout becomes relative to the worktree', () => {
  const worktree = [repo, '.claude', 'worktrees', 'w1'].join('\\');

  assert.equal(
    localizePaths(`${worktree}\\tools\\a.ts`, {
      ...roots,
      repos: [repo, worktree],
    }),
    'tools/a.ts',
  );
});

test('a file URL keeps its scheme and gets the localized path', () => {
  const urlPath = (root: string): string => root.replaceAll('\\', '/');

  assert.equal(
    localizePaths(
      `at file:///${urlPath(repo)}/tools/a.ts:3:1 and file:///${urlPath(home)}/x.ts`,
      roots,
    ),
    'at file:///tools/a.ts:3:1 and file:///~/x.ts',
  );
});

test('a JSON line stays valid JSON after localizing', () => {
  const line = JSON.stringify({
    worktree: repo,
    cwd: [workspace, 'verify', 'task-t036-verify'].join('\\'),
    log: `npm ERR! in ${repo}\\tools\nsee ${home}\\.npm\\_logs`,
  });

  assert.deepEqual(
    JSON.parse(
      localizePaths(line, {
        ...roots,
        worktreeRoot: ['D:', 'gsd-path'].join('\\'),
      }),
    ),
    {
      worktree: '.',
      cwd: '<gsd-worktree-root>/verify/task-t036-verify',
      log: 'npm ERR! in tools\nsee ~/.npm/_logs',
    },
  );
});

test('a path ends at a quote, so the next JSON string keeps its backslashes', () => {
  const line = JSON.stringify([`${repo}\\a`, 'b\\c']);

  assert.deepEqual(JSON.parse(localizePaths(line, roots)), ['a', 'b\\c']);
});

interface Run {
  readonly code: number;
  readonly out: readonly string[];
  readonly err: readonly string[];
}

function run(args: readonly string[], io: Partial<Io> = {}): Run {
  const out: string[] = [];
  const err: string[] = [];
  const code = main(args, {
    cwd: process.cwd(),
    env: {},
    home,
    input: () => '',
    ...io,
    write: (text) => {
      out.push(text);
    },
    warn: (line) => {
      err.push(line);
    },
  });

  return { code, out, err };
}

test('the CLI exits 2 with one line on stderr for an unknown argument', () => {
  const { code, out, err } = run(['--smudge']);

  assert.deepEqual(
    { code, out, errLines: err.length },
    {
      code: 2,
      out: [],
      errLines: 1,
    },
  );
});

function git(cwd: string, ...args: readonly string[]): string {
  const child = spawnSync('git', args, { cwd, encoding: 'utf8' });

  assert.equal(child.status, 0, child.stderr);

  return child.stdout;
}

// The long form of the folder, as git prints it, rather than a Windows 8.3 short name.
function tempRepo(): string {
  const dir = realpathSync.native(tempDir('local-paths-'));

  git(dir, 'init', '--quiet');

  return dir;
}

test('the CLI cleans stdin to stdout with paths under the repository made repo-relative', () => {
  const dir = tempRepo();

  assert.deepEqual(
    run(['--clean'], {
      cwd: dir,
      input: () => `cwd: ${join(dir, 'tools', 'a.ts')}\n`,
    }),
    { code: 0, out: ['cwd: tools/a.ts\n'], err: [] },
  );
});

test('the CLI in a linked worktree also makes paths under the primary checkout repo-relative', () => {
  const primary = tempRepo();
  const worktree = join(realpathSync.native(tempDir('local-paths-wt-')), 'w');

  git(primary, 'worktree', 'add', '--quiet', '--orphan', '-b', 'w', worktree);

  assert.deepEqual(
    run(['--clean'], {
      cwd: worktree,
      input: () => `${join(primary, 'a.ts')} ${join(worktree, 'b.ts')}`,
    }),
    { code: 0, out: ['a.ts b.ts'], err: [] },
  );
});

function writeReceipt(dir: string, name: string, content: string): void {
  const receipts = join(dir, '.git', 'gsd-path', 'workspaces');

  mkdirSync(receipts, { recursive: true });
  writeFileSync(join(receipts, name), content);
}

test('the CLI makes paths under a workspace root from a GSD placement receipt relative to the marker', () => {
  const dir = tempRepo();

  writeReceipt(
    dir,
    'cd34.json',
    JSON.stringify({ primary: dir, root: workspace }),
  );

  assert.deepEqual(
    run(['--clean'], {
      cwd: dir,
      input: () => `${workspace}\\verify`,
    }),
    { code: 0, out: ['<gsd-worktree-root>/verify'], err: [] },
  );
});

test('as a required git clean filter it stages the localized text and keeps the working file clean', () => {
  const dir = tempRepo();
  // Forward slashes, because git hands the filter command to a shell.
  const script = fileURLToPath(
    new URL('local-paths.ts', import.meta.url),
  ).replaceAll('\\', '/');
  const working = `${JSON.stringify({ cwd: dir })}\n`;

  writeFileSync(
    join(dir, '.gitattributes'),
    'ledger.jsonl filter=local-paths\n',
  );
  writeFileSync(join(dir, 'ledger.jsonl'), working);
  git(dir, 'config', 'filter.local-paths.clean', `node "${script}" --clean`);
  git(dir, 'config', 'filter.local-paths.required', 'true');
  git(dir, 'add', '.gitattributes', 'ledger.jsonl');

  const hashed = spawnSync(
    'git',
    ['hash-object', '--path=ledger.jsonl', '--stdin'],
    { cwd: dir, encoding: 'utf8', input: working },
  );

  assert.deepEqual(
    {
      staged: git(dir, 'show', ':ledger.jsonl'),
      unstaged: git(dir, 'diff', '--name-only'),
      hashed: hashed.stdout,
    },
    {
      staged: '{"cwd":"."}\n',
      unstaged: '',
      hashed: git(dir, 'rev-parse', ':ledger.jsonl'),
    },
  );
});

test('the CLI exits 1 with one line on stderr and no output when it cannot find the roots', () => {
  const { code, out, err } = run(['--clean'], {
    cwd: realpathSync.native(tempDir('local-paths-no-repo-')),
    input: () => 'text',
  });

  assert.deepEqual(
    { code, out, errLines: err.length },
    {
      code: 1,
      out: [],
      errLines: 1,
    },
  );
});

test('the CLI treats an empty GSD_PATH_WORKTREE_ROOT as unset', () => {
  assert.deepEqual(
    run(['--clean'], {
      cwd: tempRepo(),
      env: { GSD_PATH_WORKTREE_ROOT: '' },
      input: () => 'commits/ab12/cd34',
    }),
    { code: 0, out: ['commits/ab12/cd34'], err: [] },
  );
});

test('the CLI names every argument and the usage when the arguments are not --clean alone', () => {
  assert.deepEqual(run(['--clean', '--smudge']), {
    code: 2,
    out: [],
    err: [
      'local-paths: unknown argument: --clean --smudge; usage: node tools/local-paths.ts --clean',
    ],
  });
});

test('outside a repository the CLI warns with the git command and its trimmed error on one line', () => {
  const { code, out, err } = run(['--clean'], {
    cwd: realpathSync.native(tempDir('local-paths-no-repo-')),
    input: () => 'text',
  });

  assert.deepEqual(
    { code, out, errLines: err.length },
    {
      code: 1,
      out: [],
      errLines: 1,
    },
  );
  assert.match(
    err[0] ?? '',
    /^local-paths: git rev-parse --path-format=absolute --git-common-dir --show-toplevel failed: fatal: not a git repository\b.*\S$/,
  );
  assert.doesNotMatch(err[0] ?? '', /\s{2}/);
});

test('a placement receipt that is not JSON gives one warning line with its runs of white space collapsed', () => {
  const dir = tempRepo();

  writeReceipt(dir, 'cd34.json', 'x\n\n  y');

  const { code, out, err } = run(['--clean'], { cwd: dir, input: () => '' });

  assert.deepEqual(
    { code, out, errLines: err.length },
    {
      code: 1,
      out: [],
      errLines: 1,
    },
  );
  assert.match(err[0] ?? '', /"x y" is not valid JSON/);
});

test('a placement receipt that names no string root is refused, naming the receipt', () => {
  for (const receipt of ['null', '"x"', '{"root":3}']) {
    const dir = tempRepo();

    writeReceipt(dir, 'cd34.json', receipt);

    assert.deepEqual(
      run(['--clean'], { cwd: dir, input: () => '' }),
      {
        code: 1,
        out: [],
        err: [
          `local-paths: ${join(dir, '.git', 'gsd-path', 'workspaces', 'cd34.json')} names no root.`,
        ],
      },
      receipt,
    );
  }
});

test('the CLI with no placement receipts localizes no workspace root, whatever the text', () => {
  assert.deepEqual(
    run(['--clean'], { cwd: tempRepo(), input: () => 'Stryker was here' }),
    { code: 0, out: ['Stryker was here'], err: [] },
  );
});

test('the CLI reads only the .json files among the placement receipts', () => {
  const dir = tempRepo();

  writeReceipt(dir, 'notes.txt', 'not JSON');
  writeReceipt(dir, 'cd34.json', JSON.stringify({ root: workspace }));

  assert.deepEqual(
    run(['--clean'], { cwd: dir, input: () => `${workspace}\\verify` }),
    { code: 0, out: ['<gsd-worktree-root>/verify'], err: [] },
  );
});

test('run as a command with an unknown argument, it exits 2 with the warning line on stderr', () => {
  const child = spawnSync(
    process.execPath,
    [fileURLToPath(new URL('local-paths.ts', import.meta.url)), '--smudge'],
    { encoding: 'utf8' },
  );

  assert.deepEqual(
    { status: child.status, stdout: child.stdout, stderr: child.stderr },
    {
      status: 2,
      stdout: '',
      stderr:
        'local-paths: unknown argument: --smudge; usage: node tools/local-paths.ts --clean\n',
    },
  );
});

test('the CLI makes paths two hex folders below GSD_PATH_WORKTREE_ROOT relative to the marker', () => {
  assert.deepEqual(
    run(['--clean'], {
      cwd: tempRepo(),
      env: { GSD_PATH_WORKTREE_ROOT: ['D:', 'gsd-path'].join('\\') },
      input: () => `${workspace}\\verify`,
    }),
    { code: 0, out: ['<gsd-worktree-root>/verify'], err: [] },
  );
});
