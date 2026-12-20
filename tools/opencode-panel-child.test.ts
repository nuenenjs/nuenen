import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { delimiter, join } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { type OpencodeRun, runPanelChild } from './opencode-panel-child.ts';
import { replyInstruction } from './panel-file.ts';
import { tempDir } from './temp-dir.ts';

interface FakeOpencode {
  readonly calls: readonly {
    readonly args: readonly string[];
    readonly input: string;
    readonly env: Readonly<Record<string, string>>;
  }[];
  readonly run: OpencodeRun;
}

function fakeOpencode(exitCode = 0, stdout = ''): FakeOpencode {
  const calls: {
    args: readonly string[];
    input: string;
    env: Readonly<Record<string, string>>;
  }[] = [];

  return {
    calls,
    run: (args, input, env) => {
      calls.push({ args, input, env });

      return { exitCode, stdout };
    },
  };
}

function assertRefusedBeforeOpencode(
  brief: string,
  forwardedArgs: readonly string[] = [],
): void {
  const opencode = fakeOpencode();

  const result = runPanelChild(
    forwardedArgs,
    brief,
    tempDir('panel-'),
    opencode.run,
  );

  assert.ok(!result.ok && result.reason !== '');
  assert.equal(opencode.calls.length, 0);
}

const outputLine = 'Write exactly this output file: panel.md';

test('a brief without an output line is refused before opencode starts', () => {
  assertRefusedBeforeOpencode('Review the plan.\n');
});

test('run as a command, a refused brief exits non-zero with the reason on stderr', () => {
  const child = spawnSync(
    process.execPath,
    [join(import.meta.dirname, 'opencode-panel-child.ts')],
    { cwd: tempDir('panel-'), input: 'Review the plan.\n', encoding: 'utf8' },
  );

  assert.equal(child.status, 1);
  assert.match(child.stderr, /Write exactly this output file/);
});

test('an output path above the working directory is refused before opencode starts', () => {
  assertRefusedBeforeOpencode('Write exactly this output file: ../escape.md\n');
});

const refusedArgs: readonly string[] = [
  '--auto',
  '--agent',
  '--agent=build',
  '--server',
  '--server=http://localhost:4096',
  '--continue',
  '-c',
  '--session',
  '-s',
  '--session=ses_1',
  '--fork',
  '--file',
  '-f',
  '--file=notes.md',
];

refusedArgs.forEach((arg) => {
  test(`the forwarded arg ${arg} is refused before opencode starts`, () => {
    assertRefusedBeforeOpencode(`${outputLine}\n`, ['-m', 'model', arg]);
  });
});

// OpenCode may add flags in a later version; only the listed ones pass.
[
  ['--print-logs'],
  ['--title', 'x'],
  ['--model'],
  ['-m', '--variant', 'high'],
  ['model'],
].forEach((args) => {
  test(`the forwarded args ${args.join(' ')} hold a flag outside the list or one without its value and are refused before opencode starts`, () => {
    assertRefusedBeforeOpencode(`${outputLine}\n`, args);
  });
});

test('the listed flags pass with their values, inline or after them', () => {
  const opencode = fakeOpencode();
  const args = ['--model=m', '-m', 'm', '--variant', 'high', '--variant=max'];

  runPanelChild(args, `${outputLine}\n`, tempDir('panel-'), opencode.run);

  assert.deepEqual(opencode.calls[0]?.args.slice(4), args);
});

test('a working directory that holds the store folder is refused before opencode starts', () => {
  const workDir = tempDir('panel-');
  const opencode = fakeOpencode();

  mkdirSync(join(workDir, '.oracle'));

  const result = runPanelChild([], `${outputLine}\n`, workDir, opencode.run);

  assert.ok(!result.ok && result.reason.includes('store'));
  assert.equal(opencode.calls.length, 0);
});

test('a forwarded arg with a cmd.exe metacharacter is refused before opencode starts', () => {
  assertRefusedBeforeOpencode(`${outputLine}\n`, ['-m', 'model&calc']);
});

test('opencode runs standalone with JSON events, then the forwarded args in their order', () => {
  const opencode = fakeOpencode();

  runPanelChild(
    ['-m', 'opencode/deepseek-v4.1-flash-free', '--variant', 'high'],
    `Review the plan.\n${outputLine}\n`,
    tempDir('panel-'),
    opencode.run,
  );

  assert.deepEqual(opencode.calls[0]?.args, [
    'run',
    '--standalone',
    '--format',
    'json',
    '-m',
    'opencode/deepseek-v4.1-flash-free',
    '--variant',
    'high',
  ]);
});

test('opencode reads the brief and then the reply instruction on stdin', () => {
  const opencode = fakeOpencode();
  const brief = `Review the plan.\n${outputLine}\n`;

  runPanelChild([], brief, tempDir('panel-'), opencode.run);

  assert.equal(
    opencode.calls[0]?.input,
    `${brief}\n\n${replyInstruction('panel.md')}\n`,
  );
});

interface Rule {
  readonly action: string;
  readonly resource: string;
  readonly effect: string;
}

function isRule(value: unknown): value is Rule {
  return (
    typeof value === 'object' &&
    value !== null &&
    'action' in value &&
    typeof value.action === 'string' &&
    'resource' in value &&
    typeof value.resource === 'string' &&
    'effect' in value &&
    typeof value.effect === 'string'
  );
}

// OpenCode 2.0.29's matching: `*` is any run of characters, `/` included, and case is ignored on Windows.
function wildcardMatch(input: string, pattern: string): boolean {
  const escaped = pattern
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '.*')
    .replace(/\?/g, '.');

  return new RegExp(
    `^${escaped}$`,
    process.platform === 'win32' ? 'si' : 's',
  ).test(input);
}

// The effect OpenCode 2.0.29 gives an action on a resource: the last matching rule wins.
function effectOf(action: string, resource: string): string | undefined {
  const opencode = fakeOpencode();
  runPanelChild([], `${outputLine}\n`, tempDir('panel-'), opencode.run);
  const config: unknown = JSON.parse(
    opencode.calls[0]?.env['OPENCODE_CONFIG_CONTENT'] ?? '{}',
  );
  const rules =
    typeof config === 'object' &&
    config !== null &&
    'permissions' in config &&
    Array.isArray(config.permissions)
      ? config.permissions.filter(isRule)
      : [];

  return rules.findLast(
    (rule) =>
      wildcardMatch(action, rule.action) &&
      wildcardMatch(resource, rule.resource),
  )?.effect;
}

test('opencode runs under a config that allows reads, globs and greps inside the working directory and denies the rest', () => {
  assert.equal(effectOf('read', 'tools/check-replay.ts'), 'allow');
  assert.equal(effectOf('glob', '**/*.ts'), 'allow');
  assert.equal(effectOf('grep', 'runPanelChild'), 'allow');
  assert.equal(effectOf('edit', 'tools/check-replay.ts'), 'deny');
  assert.equal(effectOf('shell', 'git status'), 'deny');
  assert.equal(effectOf('external_directory', 'D:/elsewhere/*'), 'deny');
});

test('opencode runs under a config that denies reads of the git-ignored store and of anything under it', () => {
  assert.equal(effectOf('read', '.oracle'), 'deny');
  assert.equal(effectOf('read', '.oracle/README.md'), 'deny');
  assert.equal(effectOf('read', '.oracle/an-entry/index.md'), 'deny');
});

function textLine(text: string): string {
  return JSON.stringify({
    type: 'text',
    timestamp: 1,
    sessionID: 's',
    part: {
      id: 'p',
      sessionID: 's',
      messageID: 'm',
      type: 'text',
      text,
      time: { start: 1, end: 2 },
    },
  });
}

test('the text of a successful run is written to the output file', () => {
  const workDir = tempDir('panel-');

  const result = runPanelChild(
    [],
    `${outputLine}\n`,
    workDir,
    fakeOpencode(0, `${textLine('## Report\n\nNone.\n')}\n`).run,
  );

  assert.deepEqual(result, { ok: true });
  assert.equal(
    readFileSync(join(workDir, 'panel.md'), 'utf8'),
    '## Report\n\nNone.\n',
  );
});

function writtenOutput(stdout: string): string {
  const workDir = tempDir('panel-');

  runPanelChild([], `${outputLine}\n`, workDir, fakeOpencode(0, stdout).run);

  return readFileSync(join(workDir, 'panel.md'), 'utf8');
}

test('a reply that is one fenced block is written without its fence lines', () => {
  assert.equal(
    writtenOutput(`${textLine('```markdown\nNone.\n```\n')}\n`),
    'None.\n',
  );
});

test('stdout lines that are not JSON are ignored', () => {
  assert.equal(
    writtenOutput(`Loading config\n${textLine('None.\n')}\n{ broken\n`),
    'None.\n',
  );
});

test('an event of another type is not the reply, even with a text part', () => {
  const reasoning = JSON.stringify({
    type: 'reasoning',
    part: { type: 'reasoning', text: 'Thinking.' },
  });

  assert.equal(
    writtenOutput(`${textLine('Final.\n')}\n${reasoning}\n`),
    'Final.\n',
  );
});

test('the reply is the text of the last text event', () => {
  assert.equal(
    writtenOutput(`${textLine('Let me read.')}\n${textLine('Final.\n')}\n`),
    'Final.\n',
  );
});

test('a JSON null and text events without a text string are not the reply', () => {
  const malformed = [
    'null',
    JSON.stringify({ type: 'text', part: 'Not a part.' }),
    JSON.stringify({ type: 'text', part: null }),
    JSON.stringify({ type: 'text', part: { text: 7 } }),
  ];

  assert.equal(
    writtenOutput(`${textLine('Final.\n')}\n${malformed.join('\n')}\n`),
    'Final.\n',
  );
});

function assertFailsWithoutOutputFile(exitCode: number, stdout: string): void {
  const workDir = tempDir('panel-');

  const result = runPanelChild(
    [],
    `${outputLine}\n`,
    workDir,
    fakeOpencode(exitCode, stdout).run,
  );

  assert.ok(!result.ok && result.reason !== '');
  assert.deepEqual(readdirSync(workDir), []);
}

test('a run without a text event fails and leaves no output file', () => {
  assertFailsWithoutOutputFile(0, '{"type":"step_start","part":{}}\n');
});

test('a failed opencode run fails and leaves no output file, even with a text reply', () => {
  assertFailsWithoutOutputFile(1, `${textLine('Half a review.')}\n`);
});

test('a run whose last text event is empty fails and leaves no output file', () => {
  assertFailsWithoutOutputFile(
    0,
    `${textLine('Let me read.')}\n${textLine(' \n')}\n`,
  );
});

// An opencode on the PATH that prints a text event, reads its brief and then kills itself.
function stoppedOpencodeDir(): string {
  const binDir = tempDir('fake-opencode-');
  const script = join(binDir, 'stop.ts');
  writeFileSync(
    script,
    `import { writeFileSync } from 'node:fs';\nprocess.stdout.write(${JSON.stringify(`${textLine('Half a review.')}\n`)});\nprocess.stdin.resume();\nprocess.stdin.on('end', () => {\n  writeFileSync(new URL('started', import.meta.url), '');\n  process.kill(process.pid, 'SIGKILL');\n});\n`,
  );

  if (process.platform === 'win32') {
    writeFileSync(
      join(binDir, 'opencode.cmd'),
      `@"${process.execPath}" "${script}"\r\n`,
    );
  } else {
    writeFileSync(
      join(binDir, 'opencode'),
      `#!/bin/sh\nexec "${process.execPath}" "${script}"\n`,
    );
    chmodSync(join(binDir, 'opencode'), 0o755);
  }

  return binDir;
}

// An opencode that writes one stderr line, prints a text event whose text is its arguments, input and
// config as JSON, and exits with FAKE_EXIT. On Windows it is the batch file opencode.cmd; elsewhere it
// is a shell script under each name asked for, so the Windows branch runs on any host.
function echoOpencodeDir(names: readonly string[] = ['opencode.cmd']): string {
  const binDir = tempDir('fake-opencode-');
  const script = join(binDir, 'echo.ts');
  writeFileSync(
    script,
    "import { readFileSync } from 'node:fs';\nconst input = readFileSync(0, 'utf8');\nprocess.stderr.write('fake opencode stderr\\n');\nconst text = JSON.stringify({ args: process.argv.slice(2), input, config: process.env['OPENCODE_CONFIG_CONTENT'] ?? null, padding: 'x'.repeat(100) });\nprocess.stdout.write(JSON.stringify({ type: 'text', part: { text } }));\nprocess.exitCode = Number(process.env['FAKE_EXIT'] ?? '0');\n",
  );

  if (process.platform === 'win32') {
    writeFileSync(
      join(binDir, 'opencode.cmd'),
      `@"${process.execPath}" "${script}" %*\r\n`,
    );
  } else {
    for (const name of names) {
      writeFileSync(
        join(binDir, name),
        `#!/bin/sh\nexec "${process.execPath}" "${script}" "$@"\n`,
      );
      chmodSync(join(binDir, name), 0o755);
    }
  }

  return binDir;
}

const pathKey =
  Object.keys(process.env).find((key) => key.toUpperCase() === 'PATH') ??
  'PATH';

// Calls runOpencodeProcess in a process of its own whose PATH holds binDir alone.
function runOpencodeIn(
  binDir: string,
  platform: string,
  args: readonly string[],
  env: Readonly<Record<string, string>> = {},
): { readonly result: unknown; readonly stderr: string } {
  const runner = join(tempDir('opencode-runner-'), 'run.ts');
  writeFileSync(
    runner,
    `import { runOpencodeProcess } from ${JSON.stringify(pathToFileURL(join(import.meta.dirname, 'opencode-panel-child.ts')).href)};\nconst [platform, ...args] = process.argv.slice(2);\nprocess.stdout.write(JSON.stringify(runOpencodeProcess(args, 'the brief', { OPENCODE_CONFIG_CONTENT: 'config' }, platform)));\n`,
  );
  const child = spawnSync(process.execPath, [runner, platform, ...args], {
    encoding: 'utf8',
    env: { ...process.env, [pathKey]: binDir, ...env },
  });

  return { result: JSON.parse(child.stdout), stderr: child.stderr };
}

function exitCodeOf(result: unknown): unknown {
  return typeof result === 'object' && result !== null
    ? Object.entries(result).find(([key]) => key === 'exitCode')?.[1]
    : undefined;
}

test('on Windows opencode starts as opencode.cmd through a shell, with each argument whole, and its events come back as text', () => {
  const { result } = runOpencodeIn(echoOpencodeDir(), 'win32', ['run', 'a b']);

  assert.deepEqual(result, {
    exitCode: 0,
    stdout: JSON.stringify({
      type: 'text',
      part: {
        text: JSON.stringify({
          args: ['run', 'a b'],
          input: 'the brief',
          config: 'config',
          padding: 'x'.repeat(100),
        }),
      },
    }),
  });
});

test("opencode's stderr reaches the wrapper's stderr, and its exit code comes back", () => {
  const { result, stderr } = runOpencodeIn(echoOpencodeDir(), 'win32', [], {
    FAKE_EXIT: '3',
  });

  assert.equal(stderr, 'fake opencode stderr\n');
  assert.equal(exitCodeOf(result), 3);
});

test('an opencode that does not start is named on stderr and counts as exit code 1', () => {
  const { result, stderr } = runOpencodeIn(
    tempDir('no-opencode-'),
    'linux',
    [],
  );

  assert.match(stderr, /^opencode did not start: .*ENOENT.*\n$/);
  assert.equal(exitCodeOf(result), 1);
});

test('run as a command, opencode gets the fixed and forwarded args, its reply is written, and the wrapper exits 0', () => {
  const workDir = tempDir('panel-');

  const child = spawnSync(
    process.execPath,
    [join(import.meta.dirname, 'opencode-panel-child.ts'), '-m', 'model'],
    {
      cwd: workDir,
      input: `${outputLine}\n`,
      encoding: 'utf8',
      env: {
        ...process.env,
        [pathKey]: echoOpencodeDir(['opencode', 'opencode.cmd']),
      },
    },
  );

  assert.equal(child.status, 0);
  assert.match(child.stderr, /^fake opencode stderr\n/);
  assert.doesNotMatch(child.stderr, /opencode-panel-child:/);
  const reply: unknown = JSON.parse(
    readFileSync(join(workDir, 'panel.md'), 'utf8'),
  );
  assert.ok(typeof reply === 'object' && reply !== null);
  assert.deepEqual(Object.entries(reply).find(([key]) => key === 'args')?.[1], [
    'run',
    '--standalone',
    '--format',
    'json',
    '-m',
    'model',
  ]);
});

test('run as a command, a stopped opencode child makes the wrapper exit non-zero and leave no output file', () => {
  const workDir = tempDir('panel-');
  const binDir = stoppedOpencodeDir();

  const child = spawnSync(
    process.execPath,
    [join(import.meta.dirname, 'opencode-panel-child.ts')],
    {
      cwd: workDir,
      input: `${outputLine}\n`,
      encoding: 'utf8',
      env: {
        ...process.env,
        [pathKey]: `${binDir}${delimiter}${process.env[pathKey] ?? ''}`,
      },
    },
  );

  assert.ok(existsSync(join(binDir, 'started')));
  assert.notEqual(child.status, 0);
  assert.deepEqual(readdirSync(workDir), []);
});
