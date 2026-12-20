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
import { pathToFileURL } from 'node:url';
import { type CmdcRun, runPanelChild } from './cmdc-panel-child.ts';
import { tempDir } from './temp-dir.ts';

interface FakeCmdc {
  readonly calls: readonly {
    readonly args: readonly string[];
    readonly input: string;
  }[];
  readonly run: CmdcRun;
}

function fakeCmdc(exitCode = 0, stdout = 'reply\n'): FakeCmdc {
  const calls: { args: readonly string[]; input: string }[] = [];

  return {
    calls,
    run: (args, input) => {
      calls.push({ args, input });

      return { exitCode, stdout };
    },
  };
}

function assertRefusedBeforeCmdc(
  brief: string,
  forwardedArgs: readonly string[] = [],
  workDir: string = tempDir('panel-'),
): void {
  const cmdc = fakeCmdc();

  const result = runPanelChild(forwardedArgs, brief, workDir, cmdc.run);

  assert.ok(!result.ok && result.reason !== '');
  assert.equal(cmdc.calls.length, 0);
}

const outputLine = 'Write exactly this output file: panel.md';

test('a brief without an output line is refused before cmdc starts', () => {
  assertRefusedBeforeCmdc('Review the plan.\n');
});

test('run as a command, a refused brief exits non-zero with the reason on stderr', () => {
  const child = spawnSync(
    process.execPath,
    [join(import.meta.dirname, 'cmdc-panel-child.ts')],
    { cwd: tempDir('panel-'), input: 'Review the plan.\n', encoding: 'utf8' },
  );

  assert.equal(child.status, 1);
  assert.match(child.stderr, /Write exactly this output file/);
});

test('an output path above the working directory is refused before cmdc starts', () => {
  assertRefusedBeforeCmdc('Write exactly this output file: ../escape.md\n');
});

const writeGrantingArgs: readonly string[] = [
  '--yolo',
  '--dangerously-skip-permissions',
  '--tools-all',
  '--tools-enable',
  '--tools-enable=Bash',
  '--accept-edits',
  '--permission-mode',
  '--safe-mode',
  '--permission-mode=auto',
];

writeGrantingArgs.forEach((arg) => {
  test(`the forwarded arg ${arg} is refused before cmdc starts`, () => {
    assertRefusedBeforeCmdc(`${outputLine}\n`, ['-m', 'model', arg]);
  });
});

const unlistedArgs: readonly (readonly string[])[] = [
  ['--config', 'other.json'],
  ['--mod', 'other-mod'],
  ['--mod=other-mod'],
  ['--plugin-dir', 'plugins'],
  ['--add-dir', '..'],
  ['--cloud'],
  ['--resume', 'last'],
  ['-c'],
  ['--continue'],
  ['--session', 'abc'],
  ['--a-flag-cmdc-adds-later'],
  ['a-bare-word'],
];

unlistedArgs.forEach((args) => {
  test(`the forwarded args ${args.join(' ')} are refused before cmdc starts, as no listed flag`, () => {
    assertRefusedBeforeCmdc(`${outputLine}\n`, ['-m', 'model', ...args]);
  });
});

test('a listed flag with no value, or with a flag as its value, is refused before cmdc starts', () => {
  assertRefusedBeforeCmdc(`${outputLine}\n`, ['-m']);
  assertRefusedBeforeCmdc(`${outputLine}\n`, ['--effort', '--cloud']);
});

test('the refusal names the forwarded arg it stopped at and every listed flag', () => {
  const reasons = [['--cloud'], ['--effort', '--cloud']].map((args) => {
    const result = runPanelChild(
      args,
      `${outputLine}\n`,
      tempDir('panel-'),
      fakeCmdc().run,
    );

    return result.ok ? undefined : result.reason;
  });

  assert.deepEqual(reasons, [
    'The forwarded arg --cloud is not a listed flag with its value (-m, --model, --effort).',
    'The forwarded arg --effort is not a listed flag with its value (-m, --model, --effort).',
  ]);
});

test('the listed flags pass with a separate value or after an equals sign', () => {
  const cmdc = fakeCmdc();

  runPanelChild(
    ['--model=deepseek/deepseek-v4.1-flash', '--effort', 'high'],
    `${outputLine}\n`,
    tempDir('panel-'),
    cmdc.run,
  );

  assert.deepEqual(cmdc.calls[0]?.args.slice(-3), [
    '--model=deepseek/deepseek-v4.1-flash',
    '--effort',
    'high',
  ]);
});

test('a forwarded arg with a cmd.exe metacharacter is refused before cmdc starts', () => {
  assertRefusedBeforeCmdc(`${outputLine}\n`, ['-m', 'model&calc']);
});

test('cmdc starts read-only in plan mode with the firewall mod, then the forwarded args', () => {
  const cmdc = fakeCmdc();

  runPanelChild(
    ['-m', 'deepseek/deepseek-v4.1-flash', '--effort', 'high'],
    `Review the plan.\n${outputLine}\n`,
    tempDir('panel-'),
    cmdc.run,
  );

  assert.deepEqual(cmdc.calls[0]?.args, [
    '-p',
    '--skip-onboarding',
    '--no-auto-update',
    '--max-turns',
    '40',
    '--mod',
    '.commandcode/mods/oracle',
    '--permission-mode',
    'plan',
    '-m',
    'deepseek/deepseek-v4.1-flash',
    '--effort',
    'high',
  ]);
});

test('cmdc reads the brief and then one paragraph asking for the output file content as the whole reply', () => {
  const cmdc = fakeCmdc();
  const brief = `Review the plan.\n${outputLine}\n`;

  runPanelChild([], brief, tempDir('panel-'), cmdc.run);

  const input = cmdc.calls[0]?.input ?? '';
  const paragraph = input.slice(brief.length).trim();
  assert.ok(input.startsWith(brief));
  assert.match(paragraph, /panel\.md/);
  assert.doesNotMatch(paragraph, /\n\s*\n/);
});

test('a reply from a successful cmdc run is written to the output file without its fence', () => {
  const workDir = tempDir('panel-');

  const result = runPanelChild(
    [],
    `${outputLine}\n`,
    workDir,
    fakeCmdc(0, '```\n# Findings\n\nNone.\n```\n').run,
  );

  assert.deepEqual(result, { ok: true });
  assert.equal(
    readFileSync(join(workDir, 'panel.md'), 'utf8'),
    '# Findings\n\nNone.\n',
  );
});

function assertFailsWithoutOutputFile(exitCode: number, stdout: string): void {
  const workDir = tempDir('panel-');

  const result = runPanelChild(
    [],
    `${outputLine}\n`,
    workDir,
    fakeCmdc(exitCode, stdout).run,
  );

  assert.ok(!result.ok && result.reason !== '');
  assert.deepEqual(readdirSync(workDir), []);
}

test('a failed cmdc run fails and leaves no output file', () => {
  assertFailsWithoutOutputFile(1, 'half a review');
});

test('an empty reply fails and leaves no output file', () => {
  assertFailsWithoutOutputFile(0, '');
});

test('a whitespace-only reply fails and leaves no output file', () => {
  assertFailsWithoutOutputFile(0, ' \r\n\t\n');
});

// A cmdc on the PATH that reads its brief and then kills itself.
function stoppedCmdcDir(): string {
  const binDir = tempDir('fake-cmdc-');
  const script = join(binDir, 'stop.ts');
  writeFileSync(
    script,
    "import { writeFileSync } from 'node:fs';\nprocess.stdin.resume();\nprocess.stdin.on('end', () => {\n  writeFileSync(new URL('started', import.meta.url), '');\n  process.kill(process.pid, 'SIGKILL');\n});\n",
  );

  if (process.platform === 'win32') {
    writeFileSync(
      join(binDir, 'cmdc.CMD'),
      `@"${process.execPath}" "${script}"\r\n`,
    );
  } else {
    writeFileSync(
      join(binDir, 'cmdc'),
      `#!/bin/sh\nexec "${process.execPath}" "${script}"\n`,
    );
    chmodSync(join(binDir, 'cmdc'), 0o755);
  }

  return binDir;
}

// A cmdc that writes one stderr line, prints its arguments and input as JSON, and exits with FAKE_EXIT.
// On Windows it is the batch file cmdc.CMD; elsewhere it is a shell script under each name asked for,
// so the Windows branch, which starts cmdc.CMD through a shell, runs on any host.
function echoCmdcDir(names: readonly string[] = ['cmdc.CMD']): string {
  const binDir = tempDir('fake-cmdc-');
  const script = join(binDir, 'echo.ts');
  writeFileSync(
    script,
    "import { readFileSync } from 'node:fs';\nconst input = readFileSync(0, 'utf8');\nprocess.stderr.write('fake cmdc stderr\\n');\nprocess.stdout.write(JSON.stringify({ args: process.argv.slice(2), input, padding: 'x'.repeat(100) }));\nprocess.exitCode = Number(process.env['FAKE_EXIT'] ?? '0');\n",
  );

  if (process.platform === 'win32') {
    writeFileSync(
      join(binDir, 'cmdc.CMD'),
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

// Calls runCmdcProcess in a process of its own whose PATH holds binDir alone.
function runCmdcIn(
  binDir: string,
  platform: string,
  args: readonly string[],
  env: Readonly<Record<string, string>> = {},
): { readonly result: unknown; readonly stderr: string } {
  const runner = join(tempDir('cmdc-runner-'), 'run.ts');
  writeFileSync(
    runner,
    `import { runCmdcProcess } from ${JSON.stringify(pathToFileURL(join(import.meta.dirname, 'cmdc-panel-child.ts')).href)};\nconst [platform, ...args] = process.argv.slice(2);\nprocess.stdout.write(JSON.stringify(runCmdcProcess(args, 'the brief', platform)));\n`,
  );
  const child = spawnSync(process.execPath, [runner, platform, ...args], {
    encoding: 'utf8',
    env: { ...process.env, [pathKey]: binDir, ...env },
  });

  return { result: JSON.parse(child.stdout), stderr: child.stderr };
}

test('on Windows cmdc starts as cmdc.CMD through a shell, with each argument whole, and its reply comes back as text', () => {
  const { result } = runCmdcIn(echoCmdcDir(), 'win32', ['-p', 'a b']);

  assert.deepEqual(result, {
    exitCode: 0,
    stdout: JSON.stringify({
      args: ['-p', 'a b'],
      input: 'the brief',
      padding: 'x'.repeat(100),
    }),
  });
});

test("cmdc's stderr reaches the wrapper's stderr, and its exit code comes back", () => {
  const { result, stderr } = runCmdcIn(echoCmdcDir(), 'win32', [], {
    FAKE_EXIT: '3',
  });

  assert.equal(stderr, 'fake cmdc stderr\n');
  assert.ok(typeof result === 'object' && result !== null);
  assert.equal(
    Object.entries(result).find(([key]) => key === 'exitCode')?.[1],
    3,
  );
});

test('a cmdc that does not start is named on stderr and counts as exit code 1', () => {
  const { result, stderr } = runCmdcIn(tempDir('no-cmdc-'), 'linux', []);

  assert.match(stderr, /^cmdc did not start: .*ENOENT.*\n$/);
  assert.ok(typeof result === 'object' && result !== null);
  assert.equal(
    Object.entries(result).find(([key]) => key === 'exitCode')?.[1],
    1,
  );
});

test('run as a command, cmdc gets the fixed and forwarded args, its reply is written, and the wrapper exits 0', () => {
  const workDir = tempDir('panel-');

  const child = spawnSync(
    process.execPath,
    [join(import.meta.dirname, 'cmdc-panel-child.ts'), '-m', 'model'],
    {
      cwd: workDir,
      input: `${outputLine}\n`,
      encoding: 'utf8',
      env: { ...process.env, [pathKey]: echoCmdcDir(['cmdc', 'cmdc.CMD']) },
    },
  );

  assert.equal(child.status, 0);
  assert.match(child.stderr, /^fake cmdc stderr\n/);
  assert.doesNotMatch(child.stderr, /cmdc-panel-child:/);
  const reply: unknown = JSON.parse(
    readFileSync(join(workDir, 'panel.md'), 'utf8'),
  );
  assert.ok(typeof reply === 'object' && reply !== null);
  assert.deepEqual(Object.entries(reply).find(([key]) => key === 'args')?.[1], [
    '-p',
    '--skip-onboarding',
    '--no-auto-update',
    '--max-turns',
    '40',
    '--mod',
    '.commandcode/mods/oracle',
    '--permission-mode',
    'plan',
    '-m',
    'model',
  ]);
});

test('run as a command, a stopped cmdc child makes the wrapper exit non-zero and leave no output file', () => {
  const workDir = tempDir('panel-');
  const binDir = stoppedCmdcDir();

  const child = spawnSync(
    process.execPath,
    [join(import.meta.dirname, 'cmdc-panel-child.ts')],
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
