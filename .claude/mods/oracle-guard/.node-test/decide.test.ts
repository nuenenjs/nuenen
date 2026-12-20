import assert from 'node:assert/strict';
import { test } from 'node:test';
import { decide, type GuardCall, toolInputOf } from '../hooks/decide.ts';

test("a tool.call event's own keys are not the tool's input", () => {
  const event = {
    tool: 'mcp__x__y',
    tool_use_id: 't1',
    agentId: 'a1',
    requestMeta: { 'anthropic/sources': 'x' },
    path: 'a.md',
  };

  assert.deepEqual(toolInputOf(event), { path: 'a.md' });
});

const call = (
  toolName: string,
  toolInput: Readonly<Record<string, unknown>>,
  agentType?: string,
  cwd?: string,
): GuardCall => ({ toolName, toolInput, agentType, cwd });

test('a Read without a file path is let through', () => {
  assert.equal(decide(call('Read', {}), { projectDir: 'D:\\repo' }), undefined);
});

test('without a project directory, a cwd named undefined is not the project directory', () => {
  const reason = decide(
    call(
      'Bash',
      { command: 'node tools/store-check.ts .oracle' },
      undefined,
      'undefined',
    ),
  );

  assert.match(
    reason ?? '',
    /^oracle-guard: this call reaches the sealed store/,
  );
});

test('without a cwd, a project directory named undefined is not the cwd', () => {
  const reason = decide(
    call('Bash', { command: 'node tools/store-check.ts .oracle' }),
    { projectDir: 'undefined' },
  );

  assert.match(
    reason ?? '',
    /^oracle-guard: this call reaches the sealed store/,
  );
});

test('without a project directory, the curator may not write even below a cwd named undefined', () => {
  const reason = decide(
    call('Write', { file_path: '.oracle/a.md' }, 'oracle-curator', 'undefined'),
  );

  assert.match(
    reason ?? '',
    /^oracle-guard: the oracle-curator writes only inside/,
  );
});

test("the curator's relative write resolves against its cwd, not the project directory", () => {
  const options = { projectDir: 'D:\\repo' };

  assert.equal(
    decide(
      call(
        'Write',
        { file_path: 'a.md' },
        'oracle-curator',
        'D:\\repo\\.oracle\\entry',
      ),
      options,
    ),
    undefined,
  );
  assert.match(
    decide(
      call(
        'Write',
        { file_path: '.oracle/a.md' },
        'oracle-curator',
        'D:\\other',
      ),
      options,
    ) ?? '',
    /^oracle-guard: the oracle-curator writes only inside/,
  );
});
