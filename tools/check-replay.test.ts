import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, realpathSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { nxPass, replayProblems, type Pass } from './check-replay.ts';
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

// The uncached task identities as Nx prints them: each target alone and with each of its configurations.
const uncached = [
  'tooling:test',
  'tooling:test:ci',
  'tooling:overlap',
  'tooling:overlap:ci',
];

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

test('an uncached target whose name holds a colon is not counted as cached when its task ran again', () => {
  const pass = passed('> nx run tooling:check:targets\n');

  assert.deepEqual(replayProblems(pass, pass, ['tooling:check:targets']), []);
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

const checkTargets = 'nx run-many -t lint typecheck test overlap';

// A folder to run the command in: a `package.json` whose `check:targets` script is the given one, and a stand-in for
// Nx at the path the command starts. For `run-many` the stand-in prints its arguments to stderr, then the pass output
// recorded in `pass.txt` to stdout; when a `hold` file exists it then waits for a `release` file, at most five
// seconds, and writes `ended`; it exits with the status in `status.txt`. For other arguments it prints the JSON answer
// recorded for them.
function commandFolder(
  passOutput: string,
  status: number,
  answers: Readonly<Record<string, unknown>>,
  script: string = checkTargets,
): { readonly cwd: string } {
  const cwd = realpathSync.native(tempDir('check-replay-'));
  const nx = join(cwd, 'node_modules', 'nx', 'dist', 'bin');

  mkdirSync(nx, { recursive: true });
  writeFileSync(
    join(cwd, 'package.json'),
    JSON.stringify({ scripts: { 'check:targets': script } }),
  );
  writeFileSync(
    join(nx, 'nx.js'),
    [
      "const { existsSync, readFileSync, writeFileSync } = require('node:fs');",
      'const args = process.argv.slice(2);',
      "if (args[0] === 'run-many') {",
      '  process.stderr.write(`nx ${JSON.stringify(args)}\\n`);',
      "  process.stdout.write(readFileSync('pass.txt', 'utf8'));",
      "  if (existsSync('hold')) {",
      '    const end = Date.now() + 5000;',
      "    while (!existsSync('release') && Date.now() < end) {",
      '      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 20);',
      '    }',
      "    writeFileSync('ended', '');",
      '  }',
      "  process.exitCode = Number(readFileSync('status.txt', 'utf8'));",
      '} else {',
      "  const key = args.join(' ');",
      "  const answers = JSON.parse(readFileSync('nx-answers.json', 'utf8'));",
      '  if (Object.hasOwn(answers, key)) {',
      '    process.stdout.write(JSON.stringify(answers[key]));',
      '  } else {',
      '    process.stderr.write(`no answer for ${key}\\n`);',
      '    process.exitCode = 1;',
      '  }',
      '}',
      '',
    ].join('\n'),
  );
  writeFileSync(join(cwd, 'nx-answers.json'), JSON.stringify(answers));
  writeFileSync(join(cwd, 'pass.txt'), passOutput);
  writeFileSync(join(cwd, 'status.txt'), String(status));

  return { cwd };
}

function runCommand(
  folder: { readonly cwd: string },
  args: readonly string[],
): { status: number | null; stdout: string; stderr: string } {
  const child = spawnSync(
    process.execPath,
    [join(import.meta.dirname, 'check-replay.ts'), ...args],
    { cwd: folder.cwd, encoding: 'utf8' },
  );

  return { status: child.status, stdout: child.stdout, stderr: child.stderr };
}

const nxArgs = (args: readonly string[]): string =>
  `nx ${JSON.stringify(args)}\n`;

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

test('run as a command in ci mode, it runs the check targets of package.json twice under ci with static output and names what the second pass replayed and ran', () => {
  const { status, stdout, stderr } = runCommand(
    commandFolder(ciPass, 0, toolingTargets),
    ['ci', '--projects=tooling'],
  );
  const args = nxArgs([
    'run-many',
    '-t',
    'lint',
    'typecheck',
    'test',
    'overlap',
    '-c',
    'ci',
    '--output-style=static',
    '--projects=tooling',
  ]);

  assert.deepEqual(
    { status, stdout, stderr },
    {
      status: 0,
      stdout: `${ciPass}${ciPass}check-replay ci: both passes exited 0; the second replayed tooling:lint, tooling:typecheck and ran tooling:test, tooling:overlap again.\n`,
      stderr: `${args}${args}`,
    },
  );
});

test('run as a command, an uncached task that runs under a configuration is expected to run again', () => {
  const pass =
    '> nx run tooling:lint  [local cache]\n> nx run tooling:test:ci\n';
  const { status, stdout } = runCommand(
    commandFolder(pass, 0, {
      'show project tooling --json': {
        targets: {
          lint: { cache: true },
          test: { configurations: { ci: {} } },
        },
      },
    }),
    ['ci'],
  );

  assert.deepEqual(
    { status, last: stdout.split('\n').at(-2) },
    {
      status: 0,
      last: 'check-replay ci: both passes exited 0; the second replayed tooling:lint and ran tooling:test:ci again.',
    },
  );
});

test('run as a command in store mode, it runs the check targets of package.json on tooling twice with static output', () => {
  const { status, stdout, stderr } = runCommand(
    commandFolder(ciPass, 0, toolingTargets, 'nx run-many -t lint test'),
    ['store'],
  );
  const args = nxArgs([
    'run-many',
    '-t',
    'lint',
    'test',
    '-p',
    'tooling',
    '--output-style=static',
  ]);

  assert.deepEqual(
    { status, stdout, stderr },
    {
      status: 0,
      stdout: `${ciPass}${ciPass}check-replay store: both passes exited 0; the second replayed tooling:lint, tooling:typecheck and ran tooling:test, tooling:overlap again.\n`,
      stderr: `${args}${args}`,
    },
  );
});

test('run as a command, a pass prints its output while the pass is still running', async () => {
  const folder = commandFolder(ciPass, 0, toolingTargets);

  writeFileSync(join(folder.cwd, 'hold'), '');

  const child = spawn(
    process.execPath,
    [join(import.meta.dirname, 'check-replay.ts'), 'ci'],
    { cwd: folder.cwd },
  );
  let stdout = '';
  let passRunning: boolean | undefined;

  child.stdout.setEncoding('utf8').on('data', (chunk: string) => {
    stdout += chunk;

    if (passRunning === undefined && stdout.includes('tooling:overlap')) {
      passRunning = !existsSync(join(folder.cwd, 'ended'));
      writeFileSync(join(folder.cwd, 'release'), '');
    }
  });

  const status = await new Promise<number | null>((resolve) => {
    child.once('close', resolve);
  });

  assert.deepEqual({ status, passRunning }, { status: 0, passRunning: true });
});

test('run as a command, a check:targets script of another shape stops it', () => {
  const { status, stderr } = runCommand(
    commandFolder(ciPass, 0, toolingTargets, 'nx affected -t lint'),
    ['ci'],
  );

  assert.equal(status, 1);
  assert.match(
    stderr,
    /Error: package\.json's check:targets script is not "nx run-many -t <target>\.\.\.": "nx affected -t lint"/,
  );
});

test('run as a command, a check:targets script that is not nx, run-many and -t followed by targets stops it', () => {
  for (const script of [
    'npx run-many -t lint',
    'nx run-many -p lint',
    'nx run-many -t',
    'nx run-many -t lint --parallel=3',
  ]) {
    const { status, stderr } = runCommand(
      commandFolder(ciPass, 0, toolingTargets, script),
      ['ci'],
    );

    assert.equal(status, 1, script);
    assert.ok(
      stderr.includes(
        `Error: package.json's check:targets script is not "nx run-many -t <target>...": ${JSON.stringify(script)}`,
      ),
      `${script}: ${stderr}`,
    );
  }
});

test('run as a command, a package.json without a check:targets string stops it naming an empty script', () => {
  for (const manifest of [
    3,
    null,
    {},
    { scripts: 'x' },
    { scripts: null },
    { scripts: {} },
    { scripts: { 'check:targets': 3 } },
  ]) {
    const folder = commandFolder(ciPass, 0, toolingTargets);

    writeFileSync(join(folder.cwd, 'package.json'), JSON.stringify(manifest));

    const { status, stderr } = runCommand(folder, ['ci']);

    assert.equal(status, 1, JSON.stringify(manifest));
    assert.ok(
      stderr.includes(
        `Error: package.json's check:targets script is not "nx run-many -t <target>...": ""`,
      ),
      `${JSON.stringify(manifest)}: ${stderr}`,
    );
  }
});

test('run as a command, a check:targets script with runs of blanks around its words gives the same targets', () => {
  const { status, stderr } = runCommand(
    commandFolder(
      ciPass,
      0,
      toolingTargets,
      '  nx  run-many\t-t  lint   test \n',
    ),
    ['ci'],
  );
  const args = nxArgs([
    'run-many',
    '-t',
    'lint',
    'test',
    '-c',
    'ci',
    '--output-style=static',
  ]);

  assert.deepEqual({ status, stderr }, { status: 0, stderr: `${args}${args}` });
});

test('run as a command, cached tasks that ran again in the second pass are reported on stderr one line each, and it exits 1', () => {
  const pass = [
    '> nx run tooling:lint',
    '> nx run tooling:typecheck',
    '> nx run tooling:test',
    '',
  ].join('\n');
  const { status, stdout, stderr } = runCommand(
    commandFolder(pass, 0, toolingTargets),
    ['ci'],
  );
  const args = nxArgs([
    'run-many',
    '-t',
    'lint',
    'typecheck',
    'test',
    'overlap',
    '-c',
    'ci',
    '--output-style=static',
  ]);

  assert.deepEqual(
    { status, stdout, stderr },
    {
      status: 1,
      stdout: `${pass}${pass}`,
      stderr: `${args}${args}check-replay ci: The cached task tooling:lint ran again in the second pass.\ncheck-replay ci: The cached task tooling:typecheck ran again in the second pass.\n`,
    },
  );
});

test('run as a command, a second pass that replayed nothing names none replayed', () => {
  const pass = '> nx run tooling:test\n> nx run tooling:overlap\n';
  const { status, stdout } = runCommand(
    commandFolder(pass, 0, toolingTargets),
    ['ci'],
  );

  assert.deepEqual(
    { status, last: stdout.split('\n').at(-2) },
    {
      status: 0,
      last: 'check-replay ci: both passes exited 0; the second replayed none and ran tooling:test, tooling:overlap again.',
    },
  );
});

test('run as a command, the last task header of a pass output without a final newline is still read', () => {
  const pass = '> nx run tooling:lint  [local cache]\n> nx run tooling:test';
  const { status, stdout } = runCommand(
    commandFolder(pass, 0, toolingTargets),
    ['ci'],
  );

  assert.equal(status, 0, stdout);
  assert.ok(
    stdout.endsWith(
      'check-replay ci: both passes exited 0; the second replayed tooling:lint and ran tooling:test again.\n',
    ),
    stdout,
  );
});

test('run as a command, target configurations that are no object add no uncached task names', () => {
  const pass =
    '> nx run tooling:test  [local cache]\n> nx run tooling:lint:0  [local cache]\n';
  const { status, stdout, stderr } = runCommand(
    commandFolder(pass, 0, {
      'show project tooling --json': {
        targets: {
          test: { cache: true },
          lint: { configurations: 'ab' },
          overlap: { configurations: null },
        },
      },
    }),
    ['ci'],
  );

  assert.equal(status, 0, stderr);
  assert.equal(
    stdout.split('\n').at(-2),
    'check-replay ci: both passes exited 0; the second replayed tooling:test, tooling:lint:0 and ran none again.',
  );
});

test('run as a command, a failed first pass is reported on stderr with no second pass, and it exits 1', () => {
  const { status, stderr } = runCommand(
    commandFolder(ciPass, 1, toolingTargets),
    ['ci'],
  );

  assert.deepEqual(
    { status, stderr },
    {
      status: 1,
      stderr: `${nxArgs(['run-many', '-t', 'lint', 'typecheck', 'test', 'overlap', '-c', 'ci', '--output-style=static'])}check-replay ci: The first pass exited 1.\n`,
    },
  );
});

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

test('run as a command with a mode named after an inherited property, it prints the usage and exits 1', () => {
  const folder = commandFolder('', 0, {});

  assert.deepEqual(runCommand(folder, ['toString']), {
    status: 1,
    stdout: '',
    stderr:
      'usage: node tools/check-replay.ts ci --projects=<project> [nx options] | store [nx options]\n',
  });
});

test('a pass whose process cannot start rejects with the start error', async () => {
  const missing = join(tempDir('check-replay-'), 'no-such-node');

  await assert.rejects(nxPass([], missing), { code: 'ENOENT' });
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
