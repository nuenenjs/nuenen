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

test('run as a command, a stopped cmdc child makes the wrapper exit non-zero and leave no output file', () => {
  const workDir = tempDir('panel-');
  const binDir = stoppedCmdcDir();
  const pathKey =
    Object.keys(process.env).find((key) => key.toUpperCase() === 'PATH') ??
    'PATH';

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
