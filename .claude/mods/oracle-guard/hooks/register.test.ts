import type { On } from 'claude-code';
import { type Engine, expect, test } from 'claude-code/testing';

const projectDir = 'D:\\repo';
const storeIndex = 'D:\\repo\\.oracle\\talks\\index.md';

// Stands in for the session beneath the plugin: its agents, its directories, and a tool that answers.
function session(
  on: On,
  agents: readonly { readonly id: string; readonly type: string }[] = [],
  cwd = projectDir,
): void {
  on('agent.list', () => ({
    value: agents.map(({ id, type }) => ({
      id,
      type,
      description: 'd',
      status: 'running' as const,
      kind: 'local_agent' as const,
      taskStatus: 'running' as const,
      label: 'd',
      startTime: 0,
      cwd,
      tokenCount: 0,
      tokenSamples: [],
      hasRow: false,
    })),
  }));
  on('session.cwd', () => ({ value: cwd }));
  on('session.root', () => ({ value: projectDir }));
  on('tool.call', () => ({ result: 'ran' }));
}

test('a store Read on the main loop is denied', async ($, on) => {
  session(on);

  const ran = await $.tool.call({ tool: 'Read', file_path: storeIndex });

  expect(ran.deny).toMatch(/oracle-guard/);
});

test('the same Read by an oracle agent passes', async ($, on) => {
  session(on, [{ id: 'a1', type: 'oracle' }]);

  const ran = await $.tool.call({
    tool: 'Read',
    file_path: storeIndex,
    agentId: 'a1',
  });

  expect(ran.deny).toBeUndefined();
  expect(ran.result).toBe('ran');
});

test('a call from an agent the list does not name is denied when it names the store, as a workflow agent is', async ($, on) => {
  session(on, [{ id: 'a1', type: 'oracle' }]);

  const named = await $.tool.call({
    tool: 'Read',
    file_path: storeIndex,
    agentId: 'w9',
  });
  const other = await $.tool.call({
    tool: 'Read',
    file_path: 'D:\\repo\\AGENTS.md',
    agentId: 'w9',
  });

  expect(named.deny).toMatch(/oracle-guard/);
  expect(other.result).toBe('ran');
});

test('a guard that throws denies the call, even one that names nothing in the store', async ($, on) => {
  on('agent.list', () => {
    throw new Error('agent list unavailable');
  });
  on('tool.call', () => ({ result: 'ran' }));

  const ran = await $.tool.call({
    tool: 'Read',
    file_path: 'D:\\repo\\AGENTS.md',
    agentId: 'a1',
  });

  expect(ran.deny).toMatch(/oracle-guard: the guard failed/);
});

test("the store tools may name the store only from the session's project root", async ($, on) => {
  session(on);

  const ran = await $.tool.call({
    tool: 'Bash',
    command: 'node tools/store-check.ts .oracle',
  });

  expect(ran.result).toBe('ran');
});

test('the store tools are denied the store from another folder', async ($, on) => {
  session(on, [], 'D:\\elsewhere');

  const ran = await $.tool.call({
    tool: 'Bash',
    command: 'node tools/store-check.ts .oracle',
  });

  expect(ran.deny).toMatch(/oracle-guard/);
});

type Subagents = (file: string) => string;

const windowsSubagents: Subagents = (file) =>
  `C:\\Users\\u\\.claude\\projects\\D--repo\\s1\\subagents\\${file}`;
const posixSubagents: Subagents = (file) =>
  `/home/u/.claude/projects/D--repo/s1/subagents/${file}`;

// Answers the metadata file beside each transcript, as Claude Code writes it, in a subagents folder
// absolute on the engine's platform: the engine resolves any other path against the mod folder
// before a test's fs.read hook sees it. A test's own $ has no plugin root, so a classic event carries
// the question to a hook's, whose root is written in its platform's form; the returned call raises it
// once the hooks are registered.
function transcripts(
  on: On,
  owners: Readonly<Record<string, string>>,
): ($: Engine) => Promise<Subagents> {
  let at: Subagents | undefined;

  on('classic.SessionStart', ($) => {
    at = /^[A-Za-z]:[\\/]/.test($.plugin.root)
      ? windowsSubagents
      : posixSubagents;

    return {};
  });
  on('fs.read', (_, e) => {
    const owner = Object.entries(owners).find(
      ([id]) => e.path === at?.(`agent-${id}.meta.json`),
    )?.[1];

    if (owner === undefined) {
      throw new Error(`ENOENT: ${e.path}`);
    }

    return { value: JSON.stringify({ agentType: owner }) };
  });

  return async ($) => {
    await $.classic.SessionStart({ source: 'startup' });

    if (at === undefined) {
      throw new Error('the classic.SessionStart hook did not run');
    }

    return at;
  };
}

test("a Read of another agent's transcript passes", async ($, on) => {
  session(on);
  const at = await transcripts(on, { g1: 'general-purpose' })($);

  const ran = await $.tool.call({
    tool: 'Read',
    file_path: at('agent-g1.jsonl'),
  });

  expect(ran.result).toBe('ran');
});

test("a Read of an oracle agent's transcript, or of one whose metadata cannot be read, is denied", async ($, on) => {
  session(on);
  const at = await transcripts(on, { o1: 'oracle' })($);

  const oracle = await $.tool.call({
    tool: 'Read',
    file_path: at('agent-o1.jsonl'),
  });
  const unknown = await $.tool.call({
    tool: 'Read',
    file_path: at('agent-missing.jsonl'),
  });

  expect(oracle.deny).toMatch(/oracle-guard/);
  expect(unknown.deny).toMatch(/oracle-guard/);
});
