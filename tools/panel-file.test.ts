import assert from 'node:assert/strict';
import { mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import {
  outputPathOf,
  replyInstruction,
  shellArgRefusal,
  writeReply,
} from './panel-file.ts';
import { tempDir } from './temp-dir.ts';

function assertRefused(
  brief: string,
  workDir: string = tempDir('panel-'),
): void {
  const result = outputPathOf(brief, workDir);

  assert.ok(!result.ok && result.reason !== '');
}

const outputLine = 'Write exactly this output file: panel.md';

test('a brief without an output line is refused', () => {
  assertRefused('Review the plan.\n');
});

test('a brief with two output lines is refused', () => {
  assertRefused(`${outputLine}\nWrite exactly this output file: other.md\n`);
});

test('an output path above the working directory is refused', () => {
  assertRefused('Write exactly this output file: ../escape.md\n');
});

test('an absolute output path on another root is refused', () => {
  const workDir = tempDir('panel-');
  const otherRoot =
    process.platform !== 'win32'
      ? '/'
      : workDir.toUpperCase().startsWith('Z:')
        ? 'Y:\\'
        : 'Z:\\';

  assertRefused(
    `Write exactly this output file: ${otherRoot}escape.md\n`,
    workDir,
  );
});

test('the working directory itself is refused as the output path', () => {
  assertRefused('Write exactly this output file: .\n');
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
  test(`the forwarded arg ${arg} with a cmd.exe metacharacter is refused`, () => {
    const result = shellArgRefusal(['-m', arg]);

    assert.ok(result !== undefined && result.reason !== '');
  });
});

test('the reply instruction is one paragraph naming the output file', () => {
  const paragraph = replyInstruction('panel.md');

  assert.match(paragraph, /panel\.md/);
  assert.doesNotMatch(paragraph, /\n\s*\n/);
});

test('a reply is written to the output file', () => {
  const workDir = tempDir('panel-');

  const result = writeReply(workDir, 'panel.md', '# Findings\n\nNone.\n');

  assert.deepEqual(result, { ok: true });
  assert.equal(
    readFileSync(join(workDir, 'panel.md'), 'utf8'),
    '# Findings\n\nNone.\n',
  );
});

test('a successful write leaves only the output file in its folder', () => {
  const workDir = tempDir('panel-');

  writeReply(workDir, 'panel.md', 'None.\n');

  assert.deepEqual(readdirSync(workDir), ['panel.md']);
});

function writtenOutput(reply: string): string {
  const workDir = tempDir('panel-');

  writeReply(workDir, 'panel.md', reply);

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

test('an output line that does not start its line is no output line', () => {
  assertRefused('Note: Write exactly this output file: panel.md\n');
});

test('a fence with text after its closing line is written as it came', () => {
  assert.equal(writtenOutput('```\nA\n```\nmore'), '```\nA\n```\nmore');
});

test('a fence after other text is written as it came', () => {
  assert.equal(writtenOutput('intro\n```\nA\n```\n'), 'intro\n```\nA\n```\n');
  assert.equal(writtenOutput('x```\nA\n```\n'), 'x```\nA\n```\n');
});

test('a fenced reply without a final newline is written without its fence lines', () => {
  assert.equal(writtenOutput('```\nA\n```'), 'A\n');
});

test('a fence mark inside a line of the block does not keep the fence lines', () => {
  assert.equal(writtenOutput('```\nuse ``` here\n```\n'), 'use ``` here\n');
});

test('missing folders above the output file are created', () => {
  const workDir = tempDir('panel-');

  writeReply(workDir, 'review/round-1/panel.md', 'None.\n');

  assert.equal(
    readFileSync(join(workDir, 'review', 'round-1', 'panel.md'), 'utf8'),
    'None.\n',
  );
});

test('a write that cannot land fails and leaves no partial file', () => {
  const workDir = tempDir('panel-');
  mkdirSync(join(workDir, 'panel.md', 'occupied'), { recursive: true });

  const result = writeReply(workDir, 'panel.md', 'None.\n');

  assert.ok(!result.ok && result.reason !== '');
  assert.deepEqual(readdirSync(workDir), ['panel.md']);
});
