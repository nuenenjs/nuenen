import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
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

test('a brief with two output lines is refused before cmdc starts', () => {
  assertRefusedBeforeCmdc(
    `${outputLine}\nWrite exactly this output file: other.md\n`,
  );
});

test('an output path above the working directory is refused before cmdc starts', () => {
  assertRefusedBeforeCmdc('Write exactly this output file: ../escape.md\n');
});

test('an absolute output path on another root is refused before cmdc starts', () => {
  const workDir = tempDir('panel-');
  const otherRoot =
    process.platform !== 'win32'
      ? '/'
      : workDir.toUpperCase().startsWith('Z:')
        ? 'Y:\\'
        : 'Z:\\';

  assertRefusedBeforeCmdc(
    `Write exactly this output file: ${otherRoot}escape.md\n`,
    [],
    workDir,
  );
});

test('the working directory itself is refused as the output path', () => {
  assertRefusedBeforeCmdc('Write exactly this output file: .\n');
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

const shellMetacharacterArgs: readonly string[] = [
  'model&calc',
  'model|calc',
  'model<calc',
  'model>calc',
  'model^calc',
  'model%PATH%',
  'model"calc',
];

shellMetacharacterArgs.forEach((arg) => {
  test(`the forwarded arg ${arg} with a cmd.exe metacharacter is refused before cmdc starts`, () => {
    assertRefusedBeforeCmdc(`${outputLine}\n`, ['-m', arg]);
  });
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

test('a reply from a successful cmdc run is written to the output file', () => {
  const workDir = tempDir('panel-');

  const result = runPanelChild(
    [],
    `${outputLine}\n`,
    workDir,
    fakeCmdc(0, '# Findings\n\nNone.\n').run,
  );

  assert.deepEqual(result, { ok: true });
  assert.equal(
    readFileSync(join(workDir, 'panel.md'), 'utf8'),
    '# Findings\n\nNone.\n',
  );
});

test('a successful write leaves only the output file in its folder', () => {
  const workDir = tempDir('panel-');

  runPanelChild([], `${outputLine}\n`, workDir, fakeCmdc(0, 'None.\n').run);

  assert.deepEqual(readdirSync(workDir), ['panel.md']);
});

function writtenOutput(reply: string): string {
  const workDir = tempDir('panel-');

  runPanelChild([], `${outputLine}\n`, workDir, fakeCmdc(0, reply).run);

  return readFileSync(join(workDir, 'panel.md'), 'utf8');
}

test('a reply that is one fenced block is written without its fence lines', () => {
  assert.equal(
    writtenOutput('```\n# Findings\n\nNone.\n```\n'),
    '# Findings\n\nNone.\n',
  );
});

test('a fenced reply with a language tag is written without its fence lines', () => {
  assert.equal(writtenOutput('```markdown\n# Findings\n```\n'), '# Findings\n');
});

test('a reply with prose between two fenced blocks is written as it came', () => {
  const reply = '```\nfirst\n```\n\nBetween.\n\n```\nsecond\n```\n';

  assert.equal(writtenOutput(reply), reply);
});

test('missing folders above the output file are created', () => {
  const workDir = tempDir('panel-');

  runPanelChild(
    [],
    'Write exactly this output file: review/round-1/panel.md\n',
    workDir,
    fakeCmdc(0, 'None.\n').run,
  );

  assert.equal(
    readFileSync(join(workDir, 'review', 'round-1', 'panel.md'), 'utf8'),
    'None.\n',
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

test('a write that cannot land fails and leaves no partial file', () => {
  const workDir = tempDir('panel-');
  mkdirSync(join(workDir, 'panel.md', 'occupied'), { recursive: true });

  const result = runPanelChild(
    [],
    `${outputLine}\n`,
    workDir,
    fakeCmdc(0, 'None.\n').run,
  );

  assert.ok(!result.ok && result.reason !== '');
  assert.deepEqual(readdirSync(workDir), ['panel.md']);
});
