import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  chmodSync,
  existsSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { delimiter, join } from 'node:path';
import { test } from 'node:test';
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

test('opencode runs under a config that denies everything but reads, globs and greps inside the working directory', () => {
  const opencode = fakeOpencode();

  runPanelChild([], `${outputLine}\n`, tempDir('panel-'), opencode.run);

  assert.deepEqual(opencode.calls[0]?.env, {
    OPENCODE_CONFIG_CONTENT:
      '{"$schema":"https://opencode.ai/config.json","permissions":[{"action":"*","resource":"*","effect":"deny"},{"action":"read","resource":"*","effect":"allow"},{"action":"glob","resource":"*","effect":"allow"},{"action":"grep","resource":"*","effect":"allow"},{"action":"external_directory","resource":"*","effect":"deny"}]}',
  });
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

test('run as a command, a stopped opencode child makes the wrapper exit non-zero and leave no output file', () => {
  const workDir = tempDir('panel-');
  const binDir = stoppedOpencodeDir();
  const pathKey =
    Object.keys(process.env).find((key) => key.toUpperCase() === 'PATH') ??
    'PATH';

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
