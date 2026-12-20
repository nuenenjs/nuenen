// node --test .commandcode/mods/oracle/sessions.test.ts
// Which sessions the mod gates: every session but the oracle agents' own.

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  listsStore,
  withheld,
} from '../../../.claude/mods/oracle-scrub/hooks/scrub.ts';
import { fakeHost as hostIn } from './fake-host.ts';
import mod, { handBackRefusal, oracleMod } from './index.ts';

// Stands in for the store: a report holding the marker shares wording with it.
const marker = 'MARKED-SOURCE-WORDING';
const check = (text: string): string | undefined =>
  text.includes(marker) ? 'refused' : undefined;

const fakeHost = () => hostIn('D:\\repo');
const listing = 'AGENTS.md\nD:\\repo\\.oracle\\entry\\index.md';

describe('a shell listing that names a store path', () => {
  it('is withheld in a subagent:explore session', async () => {
    const host = fakeHost();
    host.factory(mod);

    const result = await host.afterToolCall(
      'shell_command',
      { command: 'git ls-files' },
      listing,
      'subagent:explore',
    );

    assert.deepEqual(result, { content: withheld, isError: false });
  });

  it('is withheld in the main session', async () => {
    const host = fakeHost();
    host.factory(mod);

    const result = await host.afterToolCall(
      'shell_command',
      { command: 'git ls-files' },
      listing,
    );

    assert.deepEqual(result, { content: withheld, isError: false });
  });

  it('is returned whole in each oracle agent session', async () => {
    for (const agent of ['oracle', 'oracle-reviewer', 'oracle-curator']) {
      const host = fakeHost();
      host.factory(mod);

      const result = await host.afterToolCall(
        'shell_command',
        { command: 'git ls-files' },
        listing,
        `subagent:${agent}`,
      );

      assert.equal(result, undefined, agent);
    }
  });
});

describe('a background oracle report read through agent_output', () => {
  const input = { action: 'wait', agent_id: 'bg-1-0000' };
  const report = (body: string): unknown => [
    {
      type: 'text',
      text: `agent_id: bg-1-0000\nagent: oracle\ndescription: x\nstatus: completed\n\n${body}`,
    },
  ];

  it('is withheld when it shares wording with the store', async () => {
    const host = fakeHost();
    host.factory(oracleMod(check));

    const result = await host.afterToolCall(
      'agent_output',
      input,
      report(`The loop ${marker} ends.`),
    );

    assert.deepEqual(result, { content: 'refused', isError: false });
  });

  it('is delivered whole when it shares no wording with the store', async () => {
    const host = fakeHost();
    host.factory(oracleMod(check));

    assert.equal(
      await host.afterToolCall('agent_output', input, report('The loop ends.')),
      undefined,
    );
  });
});

describe('the hand-back refusal', () => {
  it('tells the driver to ask the agent again, not to rewrite a report itself', () => {
    const text = handBackRefusal(2, ['words 3-9', 'words 20-27']);

    assert.match(
      text,
      /^oracle-hand-back: the oracle agent's report shares 2 /,
    );
    assert.match(text, /words 3-9; words 20-27/);
    assert.match(text, /Ask the agent again/);
    assert.match(text, /Do not restate the report from memory/);
    assert.doesNotMatch(text, /\byour report\b/);
  });
});

describe('the shell scrub and the Claude Code scrub', () => {
  // The three line forms that name the store folder with no separator after it.
  const forms = [
    'D:\\repo\\.oracle',
    'Directory of D:\\repo\\.oracle',
    'Directory: D:\\repo\\.oracle',
  ];

  it('decide each folder-alone line form alike', async () => {
    for (const line of forms) {
      const host = fakeHost();
      host.factory(mod);

      const result = await host.afterToolCall(
        'shell_command',
        { command: 'dir' },
        line,
      );

      assert.equal(result !== undefined, listsStore(line), line);
    }
  });
});

describe('a run_command whose command names a store path', () => {
  const input = { command: '/review .oracle/entry/index.md' };

  it('is denied in the main session and in an explore or oracle reader session', async () => {
    for (const session of ['main', 'subagent:explore', 'subagent:oracle']) {
      const host = fakeHost();
      host.factory(mod);

      const result = await host.beforeToolCall('run_command', input, session);

      assert.equal(result?.block, true, session);
      assert.match(result.additionalContext ?? '', /oracle-guard/, session);
    }
  });

  it('runs a run_command that names no store path', async () => {
    const host = fakeHost();
    host.factory(mod);

    assert.equal(
      await host.beforeToolCall('run_command', { command: '/gsd-path' }),
      undefined,
    );
  });
});
