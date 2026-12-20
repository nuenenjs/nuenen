// node --test .commandcode/mods/oracle/search-scrub.test.ts
// Glob, Grep and read_directory results lose their store lines outside the oracle agents, as the Claude Code
// scrub filters Glob and Grep.

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { fakeHost } from './fake-host.ts';
import mod from './index.ts';

async function scrubbed(
  toolName: string,
  input: Readonly<Record<string, unknown>>,
  text: string,
  sessionId?: string,
): Promise<unknown> {
  const host = fakeHost('D:\\repo');
  host.factory(mod);

  const result = await host.afterToolCall(
    toolName,
    input,
    [{ type: 'text', text }],
    sessionId,
  );

  return result;
}

describe('a glob result that names store paths', () => {
  it('loses those lines in the main session', async () => {
    assert.deepEqual(
      await scrubbed(
        'glob',
        { pattern: '**/*.md' },
        'Found 3 files\n  AGENTS.md\n  .oracle/entry/index.md\n  docs/a.md',
      ),
      { content: 'Found 3 files\n  AGENTS.md\n  docs/a.md', isError: false },
    );
  });

  it('is left whole in an oracle agent session', async () => {
    assert.equal(
      await scrubbed(
        'glob',
        { pattern: '**/*.md' },
        '  .oracle/entry/index.md',
        'subagent:oracle',
      ),
      undefined,
    );
  });

  it('is left to the guard when the call aims at the store', async () => {
    assert.equal(
      await scrubbed(
        'glob',
        { path: '.oracle', pattern: '*.md' },
        '  .oracle/entry/index.md',
      ),
      undefined,
    );
  });
});

describe('a grep result that names store paths', () => {
  it('loses those lines in a subagent:explore session', async () => {
    assert.deepEqual(
      await scrubbed(
        'grep',
        { pattern: 'loop', output_mode: 'content' },
        'D:/repo/.oracle/entry/a.md:3:a loop\nD:/repo/docs/b.md:7:a loop',
        'subagent:explore',
      ),
      { content: 'D:/repo/docs/b.md:7:a loop', isError: false },
    );
  });

  it('is kept whole when no line names the store', async () => {
    assert.equal(
      await scrubbed(
        'grep',
        { pattern: 'loop' },
        'D:/repo/docs/b.md:7:a loop',
      ),
      undefined,
    );
  });
});

describe('a read_directory result that names store paths', () => {
  it('loses those lines in the main session', async () => {
    assert.deepEqual(
      await scrubbed(
        'read_directory',
        { path: 'D:\\repo' },
        'Found 3 items (2 dirs, 1 files)\nDirectories:\n  .oracle/\n  docs/\nFiles:\n  AGENTS.md',
      ),
      {
        content:
          'Found 3 items (2 dirs, 1 files)\nDirectories:\n  docs/\nFiles:\n  AGENTS.md',
        isError: false,
      },
    );
  });
});
