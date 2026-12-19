import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, realpathSync, writeFileSync } from 'node:fs';
import { delimiter, join } from 'node:path';
import { test } from 'node:test';
import { npm, replayProblems, type Pass } from './check-replay.ts';
import { tempDir } from './temp-dir.ts';

// The `Run the check targets` step of `Check tooling` in check run 50471036661, the first pass on a fresh runner,
// trimmed to the task headers, the left-out lines and Nx's summary. `gh run view --log` prints each escape byte as
// `^[`; it is written back as the escape byte here.
const ciFirstPass = [
  '\u001b[7m\u001b[1m\u001b[36m NX \u001b[39m\u001b[22m\u001b[27m  \u001b[36mRunning targets \u001b[1mtypecheck\u001b[22m, \u001b[1mlint\u001b[22m, \u001b[1mtest\u001b[22m, \u001b[1mtest-mods\u001b[22m, \u001b[1moverlap\u001b[22m, \u001b[1mpublic-paths\u001b[22m for project tooling:\u001b[39m',
  '##[group]✅ \u001b[2m> \u001b[22m\u001b[2mnx run\u001b[22m tooling:test:ci',
  '\u001b[2m> \u001b[22mecho tooling:test left out under the ci configuration: its tests read the git-ignored sealed store, which no CI checkout holds',
  'tooling:test left out under the ci configuration: its tests read the git-ignored sealed store, which no CI checkout holds',
  '##[group]✅ \u001b[2m> \u001b[22m\u001b[2mnx run\u001b[22m tooling:typecheck',
  '##[group]✅ \u001b[2m> \u001b[22m\u001b[2mnx run\u001b[22m tooling:overlap:ci',
  '\u001b[2m> \u001b[22mecho tooling:overlap left out under the ci configuration: it compares text with the git-ignored sealed store, which no CI checkout holds',
  'tooling:overlap left out under the ci configuration: it compares text with the git-ignored sealed store, which no CI checkout holds',
  '##[group]✅ \u001b[2m> \u001b[22m\u001b[2mnx run\u001b[22m tooling:public-paths',
  '##[group]✅ \u001b[2m> \u001b[22m\u001b[2mnx run\u001b[22m tooling:test-mods',
  '##[group]✅ \u001b[2m> \u001b[22m\u001b[2mnx run\u001b[22m tooling:lint',
  '\u001b[7m\u001b[1m\u001b[32m NX \u001b[39m\u001b[22m\u001b[27m  \u001b[32mSuccessfully ran targets \u001b[1mtypecheck\u001b[22m, \u001b[1mlint\u001b[22m, \u001b[1mtest\u001b[22m, \u001b[1mtest-mods\u001b[22m, \u001b[1moverlap\u001b[22m, \u001b[1mpublic-paths\u001b[22m for project tooling\u001b[39m',
  '  Cache:             0/6 hit (0%)',
].join('\n');

// A second local pass of `npm run check:targets -- -c ci --projects=tooling --output-style=static` with no change,
// trimmed the same way.
const localSecondPass = [
  '\u001b[7m\u001b[1m\u001b[36m NX \u001b[39m\u001b[22m\u001b[27m  \u001b[36mRunning targets \u001b[1mtypecheck\u001b[22m, \u001b[1mlint\u001b[22m, \u001b[1mtest\u001b[22m, \u001b[1mtest-mods\u001b[22m, \u001b[1moverlap\u001b[22m, \u001b[1mpublic-paths\u001b[22m for project tooling:\u001b[39m',
  '\u001b[2m> \u001b[22m\u001b[2mnx run\u001b[22m tooling:lint  \u001b[2m[existing outputs match the cache, left as is]\u001b[22m',
  '\u001b[2m> \u001b[22m\u001b[2mnx run\u001b[22m tooling:test-mods  \u001b[2m[existing outputs match the cache, left as is]\u001b[22m',
  '\u001b[2m> \u001b[22m\u001b[2mnx run\u001b[22m tooling:typecheck  \u001b[2m[existing outputs match the cache, left as is]\u001b[22m',
  '\u001b[2m> \u001b[22m\u001b[2mnx run\u001b[22m tooling:public-paths  \u001b[2m[existing outputs match the cache, left as is]\u001b[22m',
  '\u001b[2m> \u001b[22m\u001b[2mnx run\u001b[22m tooling:overlap:ci',
  '\u001b[2m> \u001b[22mecho tooling:overlap left out under the ci configuration: it compares text with the git-ignored sealed store, which no CI checkout holds',
  'tooling:overlap left out under the ci configuration: it compares text with the git-ignored sealed store, which no CI checkout holds',
  '\u001b[2m> \u001b[22m\u001b[2mnx run\u001b[22m tooling:test:ci',
  '\u001b[2m> \u001b[22mecho tooling:test left out under the ci configuration: its tests read the git-ignored sealed store, which no CI checkout holds',
  'tooling:test left out under the ci configuration: its tests read the git-ignored sealed store, which no CI checkout holds',
  '\u001b[7m\u001b[1m\u001b[32m NX \u001b[39m\u001b[22m\u001b[27m  \u001b[32mSuccessfully ran targets \u001b[1mtypecheck\u001b[22m, \u001b[1mlint\u001b[22m, \u001b[1mtest\u001b[22m, \u001b[1mtest-mods\u001b[22m, \u001b[1moverlap\u001b[22m, \u001b[1mpublic-paths\u001b[22m for project tooling\u001b[39m',
  '\u001b[2mNx read the output from the cache instead of running the command for 4 out of 6 tasks.\u001b[22m',
  '  Cache:             4/6 hit (67%)',
].join('\n');

const uncached = ['tooling:test', 'tooling:overlap'];

const passed = (output: string): Pass => ({ status: 0, output });

test('a second pass that exits 0, replays every cached target and runs the uncached ones again is accepted', () => {
  assert.deepEqual(
    replayProblems(passed(ciFirstPass), passed(localSecondPass), uncached),
    [],
  );
});

test('a pass that exits non-zero is rejected', () => {
  assert.deepEqual(
    replayProblems(
      passed(ciFirstPass),
      { status: 1, output: localSecondPass },
      uncached,
    ),
    ['The second pass exited 1.'],
  );
});

test('a second pass in which a cached target ran again is rejected', () => {
  const lintRanAgain = localSecondPass.replace(
    'tooling:lint  \u001b[2m[existing outputs match the cache, left as is]\u001b[22m',
    'tooling:lint',
  );

  assert.deepEqual(
    replayProblems(passed(ciFirstPass), passed(lintRanAgain), uncached),
    ['The cached task tooling:lint ran again in the second pass.'],
  );
});

test('a second pass in which an uncached target replayed is rejected', () => {
  const testReplayed = localSecondPass.replace(
    'tooling:test:ci',
    'tooling:test:ci  \u001b[2m[local cache]\u001b[22m',
  );

  assert.deepEqual(
    replayProblems(passed(ciFirstPass), passed(testReplayed), uncached),
    [
      'The uncached task tooling:test:ci replayed in the second pass instead of running again.',
    ],
  );
});

test('a second pass whose task list differs from the first is rejected', () => {
  const overlapMissing = localSecondPass.replace(
    '\u001b[2mnx run\u001b[22m tooling:overlap:ci',
    '',
  );

  assert.deepEqual(
    replayProblems(passed(ciFirstPass), passed(overlapMissing), uncached),
    ['The task tooling:overlap:ci ran in one pass only.'],
  );
});

// One pass of `npm exec -- nx run-many -t test overlap -p tooling` in the primary checkout, which holds the store,
// trimmed to the task headers, the overlap tool's verdict and Nx's summary; both passes printed the same lines.
const storePass = [
  '\u001b[7m\u001b[1m\u001b[36m NX \u001b[39m\u001b[22m\u001b[27m  \u001b[36mRunning targets \u001b[1mtest\u001b[22m, \u001b[1moverlap\u001b[22m for project tooling:\u001b[39m',
  '\u001b[2m> \u001b[22m\u001b[2mnx run\u001b[22m tooling:overlap',
  '[OK] no run of 8+ words shared with the store',
  '\u001b[2m> \u001b[22m\u001b[2mnx run\u001b[22m tooling:test',
  '\u001b[34mℹ fail 0\u001b[39m',
  '\u001b[7m\u001b[1m\u001b[32m NX \u001b[39m\u001b[22m\u001b[27m  \u001b[32mSuccessfully ran targets \u001b[1mtest\u001b[22m, \u001b[1moverlap\u001b[22m for project tooling\u001b[39m',
  '  Cache:             0/2 hit (0%)',
].join('\n');

test('two store passes that run tooling:test and tooling:overlap both times are accepted', () => {
  assert.deepEqual(
    replayProblems(passed(storePass), passed(storePass), uncached),
    [],
  );
});

// The same store pass without `--output-style=static`: outside a terminal Nx prints no task header.
const storePassWithoutHeaders = [
  '\u001b[7m\u001b[1m\u001b[32m NX \u001b[39m\u001b[22m\u001b[27m  \u001b[32m2 tasks: 2 succeeded\u001b[39m',
  '\u001b[2mRe-run with --output-style=static to inline logs.\u001b[22m',
  '  Cache:             0/2 hit (0%)',
].join('\n');

test('a task header is read in each form Nx and the runner print it', () => {
  const headers = [
    '##[group]✔️ > nx run tooling:a',
    '##[group]✅  > nx run tooling:b',
    'nx run tooling:c',
    '✔ nx run tooling:d',
    '>nx run tooling:e',
  ];
  const plain = ['a', 'b', 'c', 'd', 'e'].map(
    (task) => `> nx run tooling:${task}`,
  );

  assert.deepEqual(
    replayProblems(passed(headers.join('\n')), passed(plain.join('\n')), [
      'tooling:a',
      'tooling:b',
      'tooling:c',
      'tooling:d',
      'tooling:e',
    ]),
    [],
  );
});

test('a line that only mentions nx run inside other text is no task header', () => {
  assert.deepEqual(
    replayProblems(
      passed(storePass),
      passed(`${storePass}\necho nx run tooling:ghost`),
      uncached,
    ),
    [],
  );
});

test('a pass with no task beside a pass with tasks reports those tasks, not a pass without tasks', () => {
  const none = passed(storePassWithoutHeaders);
  const tasks = passed(storePass);
  const onePassOnly = [
    'The task tooling:overlap ran in one pass only.',
    'The task tooling:test ran in one pass only.',
  ];

  assert.deepEqual(
    {
      firstEmpty: replayProblems(none, tasks, uncached),
      secondEmpty: replayProblems(tasks, none, uncached),
    },
    { firstEmpty: onePassOnly, secondEmpty: onePassOnly },
  );
});

// A folder to run the command in: a stand-in for Nx at the path the command starts, which prints the JSON answer
// recorded for its arguments, and a stand-in for npm in its own folder, which prints its arguments to stderr, then
// the pass output recorded in `pass.txt` to stdout, and exits with the status in `status.txt`.
function commandFolder(
  passOutput: string,
  status: number,
  answers: Readonly<Record<string, unknown>>,
): { readonly cwd: string; readonly bin: string } {
  const cwd = realpathSync.native(tempDir('check-replay-'));
  const nx = join(cwd, 'node_modules', 'nx', 'dist', 'bin');
  const bin = join(cwd, 'bin');
  const npm = join(bin, 'npm.cjs');

  mkdirSync(nx, { recursive: true });
  mkdirSync(bin);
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
  writeFileSync(join(cwd, 'nx-answers.json'), JSON.stringify(answers));
  writeFileSync(join(cwd, 'pass.txt'), passOutput);
  writeFileSync(join(cwd, 'status.txt'), String(status));
  writeFileSync(
    npm,
    [
      "const { readFileSync } = require('node:fs');",
      "const { join } = require('node:path');",
      'process.stderr.write(`npm ${JSON.stringify(process.argv.slice(2))}\\n`);',
      "process.stdout.write(readFileSync(join(__dirname, '..', 'pass.txt'), 'utf8'));",
      "process.exitCode = Number(readFileSync(join(__dirname, '..', 'status.txt'), 'utf8'));",
      '',
    ].join('\n'),
  );
  writeFileSync(join(bin, 'npm.cmd'), `@"${process.execPath}" "${npm}" %*\r\n`);
  writeFileSync(
    join(bin, 'npm'),
    `#!/bin/sh\nexec "${process.execPath}" "${npm}" "$@"\n`,
    { mode: 0o755 },
  );

  return { cwd, bin };
}

const pathKey =
  Object.keys(process.env).find((key) => key.toUpperCase() === 'PATH') ??
  'PATH';

function pathWith(bin: string): string {
  return `${bin}${delimiter}${process.env[pathKey] ?? ''}`;
}

// Starts the command with the stand-in npm first on its PATH.
function runCommand(
  folder: { readonly cwd: string; readonly bin: string },
  args: readonly string[],
): { status: number | null; stdout: string; stderr: string } {
  const child = spawnSync(
    process.execPath,
    [join(import.meta.dirname, 'check-replay.ts'), ...args],
    {
      cwd: folder.cwd,
      env: { ...process.env, [pathKey]: pathWith(folder.bin) },
      encoding: 'utf8',
    },
  );

  return { status: child.status, stdout: child.stdout, stderr: child.stderr };
}

// Runs npm with the stand-in npm first on this process's PATH, as the given platform would start it.
function npmAs(platform: string, args: readonly string[]): Pass {
  const { bin } = commandFolder('', 0, {});
  const before = process.env[pathKey] ?? '';

  process.env[pathKey] = pathWith(bin);

  try {
    return npm(args, platform);
  } finally {
    process.env[pathKey] = before;
  }
}

const ciPass = [
  '> nx run tooling:lint  [local cache]',
  '> nx run tooling:typecheck  [local cache]',
  '> nx run tooling:test',
  '> nx run tooling:overlap',
  '',
].join('\n');

// Targets with and without caching and two entries that are no target object; the JSON is longer than 64 bytes.
const toolingTargets = {
  'show project tooling --json': {
    targets: {
      lint: { cache: true },
      typecheck: { cache: true },
      test: {},
      overlap: { cache: false },
      build: null,
      docs: 'x',
    },
  },
};

test('run as a command in ci mode, it runs the check targets twice and names what the second pass replayed and ran', () => {
  const { status, stdout, stderr } = runCommand(
    commandFolder(ciPass, 0, toolingTargets),
    ['ci', '--projects=tooling'],
  );
  const npmArgs = `npm ${JSON.stringify(['run', 'check:targets', '--', '-c', 'ci', '--projects=tooling'])}\n`;

  assert.deepEqual(
    { status, stdout, stderr },
    {
      status: 0,
      stdout: `${ciPass}${ciPass}check-replay ci: both passes exited 0; the second replayed tooling:lint, tooling:typecheck and ran tooling:test, tooling:overlap again.\n`,
      stderr: `${npmArgs}${npmArgs}`,
    },
  );
});

test('run as a command in store mode, it runs test and overlap twice and names none replayed', () => {
  const pass = '> nx run tooling:overlap\n> nx run tooling:test\n';
  const { status, stdout, stderr } = runCommand(
    commandFolder(pass, 0, toolingTargets),
    ['store'],
  );
  const npmArgs = `npm ${JSON.stringify(['exec', '--', 'nx', 'run-many', '-t', 'test', 'overlap', '-p', 'tooling', '--output-style=static'])}\n`;

  assert.deepEqual(
    { status, stdout, stderr },
    {
      status: 0,
      stdout: `${pass}${pass}check-replay store: both passes exited 0; the second replayed none and ran tooling:overlap, tooling:test again.\n`,
      stderr: `${npmArgs}${npmArgs}`,
    },
  );
});

test('run as a command, failed passes give one problem line each on stderr and exit 1', () => {
  const { status, stderr } = runCommand(
    commandFolder(ciPass, 1, toolingTargets),
    ['ci'],
  );

  assert.equal(status, 1);
  assert.match(
    stderr,
    /\ncheck-replay ci: The first pass exited 1\.\ncheck-replay ci: The second pass exited 1\.\n$/,
  );
});

test('on Windows, npm starts through a shell, so an argument splits at its space', () => {
  assert.deepEqual(npmAs('win32', ['run', 'a b']), {
    status: 0,
    output: `\nnpm ${JSON.stringify(['run', 'a', 'b'])}\n`,
  });
});

test(
  'off Windows, each argument reaches npm whole',
  {
    skip:
      process.platform === 'win32' && 'npm starts only through a shell here',
  },
  () => {
    assert.deepEqual(npmAs('linux', ['run', 'a b']), {
      status: 0,
      output: `\nnpm ${JSON.stringify(['run', 'a b'])}\n`,
    });
  },
);

test('run as a command, a project from Nx without a targets object stops it', () => {
  for (const shown of [null, 'x', {}, { targets: 3 }, { targets: null }]) {
    const { status, stderr } = runCommand(
      commandFolder(ciPass, 0, { 'show project tooling --json': shown }),
      ['ci'],
    );

    assert.equal(status, 1, JSON.stringify(shown));
    assert.match(
      stderr,
      /\nError: nx show project tooling printed no targets\.\r?\n/,
      JSON.stringify(shown),
    );
  }
});

test('run as a command without a known mode, it prints the usage and exits 1', () => {
  const folder = commandFolder('', 0, {});

  assert.deepEqual(runCommand(folder, ['check']), {
    status: 1,
    stdout: '',
    stderr:
      'usage: node tools/check-replay.ts ci --projects=<project> [nx options] | store [nx options]\n',
  });
});

test('passes that print no task header are rejected', () => {
  assert.deepEqual(
    replayProblems(
      passed(storePassWithoutHeaders),
      passed(storePassWithoutHeaders),
      uncached,
    ),
    ['Neither pass printed a task.'],
  );
});
