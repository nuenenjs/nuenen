// node --test .commandcode/mods/oracle/tool-fields.test.ts

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { decide, type GuardCall } from './decide.ts';
import { fakeHost } from './fake-host.ts';
import mod from './index.ts';
import { withheld } from './scrub.ts';
import { decide as claudeCodeDecide } from '../../../.claude/mods/oracle-guard/hooks/decide.ts';

const projectDir = 'D:\\repo';

function call(
  toolName: string,
  toolInput: Readonly<Record<string, unknown>>,
  agentType?: string,
): GuardCall {
  return { toolName, toolInput, agentType, cwd: projectDir, projectDir };
}

const denied = /oracle-guard/;

describe('decide: read_file names every path it reads', () => {
  it('denies the listing in file_path beside a store path in paths', () => {
    assert.match(
      decide(
        call('read_file', {
          file_path: '.oracle/README.md',
          paths: ['.oracle/a/index.md'],
        }),
      ) ?? '',
      denied,
    );
  });

  it('allows the listing alone, in file_path or in paths', () => {
    assert.equal(
      decide(call('read_file', { file_path: '.oracle/README.md' })),
      undefined,
    );
    assert.equal(
      decide(call('read_file', { paths: ['.oracle/README.md'], limit: 20 })),
      undefined,
    );
  });

  it('reads a glob field it does not know as a path', () => {
    assert.match(
      decide(call('glob', { pattern: '*.md', root: '.oracle/a' })) ?? '',
      denied,
    );
  });

  it('reads a field it does not know as a path', () => {
    assert.match(
      decide(call('read_file', { path: '.oracle/a/index.md' })) ?? '',
      denied,
    );
  });
});

describe('decide: a shell call is judged by where it runs and what it is given', () => {
  it('denies powershell and shell_command run inside the store', () => {
    for (const toolName of ['powershell', 'shell_command']) {
      assert.match(
        decide(
          call(toolName, {
            command: 'Get-Content index.md',
            cwd: 'D:\\repo\\.oracle\\a',
          }),
        ) ?? '',
        denied,
        toolName,
      );
    }
  });

  it('denies monitor_command with a store path in args or directory', () => {
    assert.match(
      decide(
        call('monitor_command', { command: 'cat', args: ['.oracle/a/x.md'] }),
      ) ?? '',
      denied,
    );
    assert.match(
      decide(
        call('monitor_command', {
          command: 'ls',
          directory: 'D:\\repo\\.oracle',
        }),
      ) ?? '',
      denied,
    );
  });

  it('holds monitor_command to the overlap threshold given in args', () => {
    assert.match(
      decide(
        call('monitor_command', {
          command: 'node tools/source-overlap.ts',
          args: ['--min-words', '4', 'a.md'],
        }),
      ) ?? '',
      /--min-words/,
    );
  });

  it('denies a store tool run from a folder other than the project', () => {
    assert.match(
      decide(
        call('shell_command', {
          command: 'node tools/store-check.ts .oracle',
          cwd: 'D:\\elsewhere',
        }),
      ) ?? '',
      denied,
    );
  });
});

describe('both guards apply one set of rules', () => {
  // Each row: the Claude Code tool, its Command Code name, the input both take, and the agent type.
  const rows: readonly (readonly [
    string,
    string,
    Readonly<Record<string, unknown>>,
    string?,
  ])[] = [
    ['Read', 'read_file', { file_path: '.oracle/a/index.md' }],
    ['Read', 'read_file', { file_path: '.oracle/README.md' }],
    ['Read', 'read_file', { file_path: 'AGENTS.md' }],
    ['Read', 'read_file', { file_path: '.oracle/a/index.md' }, 'oracle'],
    ['Bash', 'shell_command', { command: 'dir .oracle' }],
    ['Bash', 'shell_command', { command: 'dir .oracle' }, 'oracle'],
    ['Bash', 'shell_command', { command: 'node tools/store-check.ts .oracle' }],
    [
      'PowerShell',
      'powershell',
      { command: 'node tools/source-overlap.ts --min-words 4 a.md' },
    ],
    ['Glob', 'glob', { pattern: '.oracle/**' }],
    ['Grep', 'grep', { pattern: 'x', path: '.oracle' }],
    ['Grep', 'grep', { pattern: '.oracle', path: 'docs' }],
    [
      'Write',
      'write_file',
      { file_path: '.oracle/a/new.md' },
      'oracle-curator',
    ],
    ['Write', 'write_file', { file_path: 'AGENTS.md' }, 'oracle-curator'],
    ['Write', 'write_file', { file_path: '.oracle/a/new.md' }],
  ];

  it('gives the same decision and wording for each call', () => {
    for (const [claudeTool, commandCodeTool, toolInput, agentType] of rows) {
      assert.equal(
        decide(call(commandCodeTool, toolInput, agentType)),
        claudeCodeDecide(
          { toolName: claudeTool, toolInput, agentType, cwd: projectDir },
          { projectDir },
        ),
        `${commandCodeTool} ${JSON.stringify(toolInput)} ${agentType ?? ''}`,
      );
    }
  });
});

describe('the mod: the session folder the host reports', () => {
  it('denies a store tool when the session runs outside the project', async () => {
    const host = fakeHost(projectDir);
    host.factory(mod);

    const result = await host.beforeToolCall(
      'shell_command',
      { command: 'node tools/store-check.ts .oracle' },
      undefined,
      'D:\\elsewhere',
    );

    assert.equal(result?.block, true);
  });
});

describe('the mod: a background shell result', () => {
  const listing = [
    { type: 'text', text: 'AGENTS.md\nD:\\repo\\.oracle\\a\\index.md' },
  ];

  it('withholds a shell_output that lists the store outside the oracle agents', async () => {
    const host = fakeHost(projectDir);
    host.factory(mod);

    const result = await host.afterToolCall(
      'shell_output',
      { id: 's1', wait: 'exit' },
      listing,
    );

    assert.equal(result?.content, withheld);
  });

  it('returns it whole in an oracle agent session', async () => {
    const host = fakeHost(projectDir);
    host.factory(mod);

    assert.equal(
      await host.afterToolCall(
        'shell_output',
        { id: 's1', wait: 'exit' },
        listing,
        'subagent:oracle-curator',
      ),
      undefined,
    );
  });
});
