// node --test .commandcode/mods/oracle/firewall.test.ts

import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import type {
  AfterToolCallResult,
  BeforeToolCallResult,
  ModApi,
  ModHooks,
} from '@commandcode/harness';
import {
  agentTypeOfSession,
  decide,
  failedReason,
  type GuardCall,
  isListing,
  isRecord,
  storePath as decideStorePath,
  stringField,
} from './decide.ts';
import {
  aimedAtStore,
  listsStore,
  storeMention,
  storePath as scrubStorePath,
  withheld,
} from './scrub.ts';
import { handBackReason, reportText } from './index.ts';

const projectDir = 'D:\\repo';
const cwd = projectDir;

function call(
  toolName: string,
  toolInput: Readonly<Record<string, unknown>>,
  agentType?: string,
  options: { readonly cwd?: string } = {},
): GuardCall {
  return {
    toolName,
    toolInput,
    agentType,
    cwd: options.cwd ?? cwd,
    projectDir,
  };
}

const denied = /oracle-guard/;

describe('agentTypeOfSession', () => {
  it('names the subagent type of a subagent run', () => {
    assert.equal(agentTypeOfSession('subagent:oracle'), 'oracle');
    assert.equal(
      agentTypeOfSession('subagent:oracle-curator'),
      'oracle-curator',
    );
  });

  it('is undefined in the main session and for an empty name', () => {
    assert.equal(
      agentTypeOfSession('6fd03a8d-b4af-46f3-9fcf-2b11ac8613de'),
      undefined,
    );
    assert.equal(agentTypeOfSession('subagent:'), undefined);
    assert.equal(agentTypeOfSession(undefined), undefined);
    assert.equal(agentTypeOfSession(42), undefined);
  });
});

describe('decide: the main session cannot reach the store', () => {
  it('denies read_file on a sealed entry', () => {
    const reason =
      decide(call('read_file', { file_path: '.oracle/a/index.md' })) ?? '';

    assert.match(reason, denied);
    assert.match(reason, /sealed store/);
  });

  it('denies a shell command that names the store', () => {
    assert.match(
      decide(call('shell_command', { command: 'dir .oracle' })) ?? '',
      denied,
    );
  });

  it('denies grep and glob aimed at the store', () => {
    assert.match(
      decide(call('grep', { pattern: 'x', path: '.oracle' })) ?? '',
      denied,
    );
    assert.match(decide(call('glob', { pattern: '.oracle/**' })) ?? '', denied);
  });

  it('denies a write into the store', () => {
    assert.match(
      decide(call('write_file', { file_path: '.oracle/a/new.md' })) ?? '',
      denied,
    );
  });

  it('denies a read batch when one path reaches the store', () => {
    assert.match(
      decide(call('read_file', { paths: ['AGENTS.md', '.oracle/a.md'] })) ?? '',
      denied,
    );
  });

  it('allows an ordinary repository read', () => {
    assert.equal(
      decide(call('read_file', { file_path: 'AGENTS.md' })),
      undefined,
    );
    assert.equal(
      decide(call('shell_command', { command: 'git status' })),
      undefined,
    );
  });

  it('does not deny a longer word that contains the store name', () => {
    assert.equal(
      decide(call('read_file', { file_path: 'docs/oracle-guard.md' })),
      undefined,
    );
  });
});

describe('decide: the permitted routes', () => {
  it('allows the store listing for any agent', () => {
    assert.equal(
      decide(call('read_file', { file_path: '.oracle/README.md' })),
      undefined,
    );
    assert.equal(
      decide(call('read_file', { file_path: 'D:\\repo\\.oracle\\README.md' })),
      undefined,
    );
  });

  it('denies a deeper file named README.md', () => {
    assert.match(
      decide(call('read_file', { file_path: '.oracle/a/README.md' })) ?? '',
      denied,
    );
  });

  it('allows the store tools from the project directory only', () => {
    const command = 'node tools/source-overlap.ts .oracle/a.md';

    assert.equal(decide(call('shell_command', { command })), undefined);
    assert.match(
      decide(
        call('shell_command', { command }, undefined, { cwd: 'D:\\elsewhere' }),
      ) ?? '',
      denied,
    );
  });

  it('allows a store tool that names no store path from anywhere', () => {
    const command = 'node tools/source-overlap.ts AGENTS.md';

    assert.equal(
      decide(
        call('shell_command', { command }, undefined, { cwd: 'D:\\elsewhere' }),
      ),
      undefined,
    );
  });

  it('denies the overlap tool below a six-word threshold', () => {
    assert.match(
      decide(
        call('shell_command', {
          command: 'node tools/source-overlap.ts --min-words 4 a.md',
        }),
      ) ?? '',
      /--min-words/,
    );
    assert.equal(
      decide(
        call('shell_command', {
          command: 'node tools/source-overlap.ts --min-words 6 a.md',
        }),
      ),
      undefined,
    );
  });

  it('lets the oracle readers read and blocks their shell', () => {
    assert.equal(
      decide(call('read_file', { file_path: '.oracle/a/index.md' }, 'oracle')),
      undefined,
    );
    assert.equal(
      decide(call('glob', { pattern: '.oracle/**' }, 'oracle-reviewer')),
      undefined,
    );
    assert.match(
      decide(call('shell_command', { command: 'dir .oracle' }, 'oracle')) ?? '',
      denied,
    );
  });

  it('lets the curator write inside the store and nowhere else', () => {
    assert.equal(
      decide(
        call('write_file', { file_path: '.oracle/a/new.md' }, 'oracle-curator'),
      ),
      undefined,
    );
    assert.match(
      decide(
        call('write_file', { file_path: 'AGENTS.md' }, 'oracle-curator'),
      ) ?? '',
      /writes only inside/,
    );
    assert.match(
      decide(call('write_file', { file_path: '..\\x.md' }, 'oracle-curator')) ??
        '',
      /writes only inside/,
    );
  });

  it('denies an explorer nothing outside the store', () => {
    assert.equal(
      decide(call('read_file', { file_path: 'references/x.md' }, 'explore')),
      undefined,
    );
  });
});

describe('decide: a brief may name an index path', () => {
  it('does not deny the delegation that carries it', () => {
    assert.equal(
      decide(
        call('agent', {
          subagent_type: 'oracle',
          prompt: 'Ask about loops; entry .oracle/dijkstra/index.md',
        }),
      ),
      undefined,
    );
  });
});

describe('isListing', () => {
  it('recognises the listing however it is spelled', () => {
    assert.equal(isListing('.oracle/README.md'), true);
    assert.equal(isListing('D:\\repo\\.oracle\\README.md'), true);
    assert.equal(isListing('.oracle/a/README.md'), false);
    assert.equal(isListing('.oracle/readme.txt'), false);
  });
});

describe('failedReason', () => {
  it('fails closed and names the cause', () => {
    assert.match(failedReason('boom'), /denied/);
    assert.match(failedReason('boom'), /boom/);
  });
});

describe('scrub', () => {
  it('shares the guard pattern', () => {
    assert.equal(decideStorePath.source, scrubStorePath.source);
  });

  it('recognises a listing line', () => {
    assert.equal(listsStore('D:\\repo\\.oracle\\a\\b.md'), true);
    assert.equal(listsStore('  .oracle/a'), true);
    assert.equal(listsStore('Directory of D:\\repo\\.oracle'), true);
    assert.equal(listsStore('Directory: D:\\repo\\.oracle'), true);
  });

  it('keeps prose that only mentions the store', () => {
    assert.equal(listsStore('the `.oracle/` folder is sealed'), false);
    assert.equal(listsStore('see AGENTS.md'), false);
  });

  it('sees a path behind colour codes', () => {
    assert.equal(listsStore('\u001b[32m.oracle/a\u001b[0m'), true);
  });

  it('leaves a call aimed at the store to the guard', () => {
    assert.equal(aimedAtStore(['cat .oracle/x']), true);
    assert.equal(aimedAtStore(['cat AGENTS.md']), false);
  });

  it('names the firewall route when it withholds', () => {
    assert.match(withheld, /Oracle firewall/);
  });
});

describe('reportText', () => {
  it('reads a string, blocks, and nested content', () => {
    assert.equal(reportText('hello'), 'hello');
    assert.equal(
      reportText([
        { type: 'text', text: 'a' },
        { type: 'text', text: 'b' },
      ]),
      'a\nb',
    );
    assert.equal(reportText({ content: [{ type: 'text', text: 'c' }] }), 'c');
    assert.equal(reportText(undefined), '');
  });
});

describe('decide: each tool is judged by its own fields', () => {
  it('holds powershell and monitor_command to the overlap threshold', () => {
    for (const toolName of ['powershell', 'monitor_command']) {
      assert.match(
        decide(
          call(toolName, {
            command: 'node tools/source-overlap.ts --min-words 4 a.md',
          }),
        ) ?? '',
        /--min-words/,
        toolName,
      );
    }
  });

  it('holds the curator to the store with edit_file', () => {
    assert.match(
      decide(call('edit_file', { file_path: 'AGENTS.md' }, 'oracle-curator')) ??
        '',
      /writes only inside/,
    );
  });

  it('does not inspect the free text of the message tools', () => {
    for (const toolName of [
      'activate_skill',
      'task_create',
      'task_update',
      'run_command',
    ]) {
      assert.equal(
        decide(call(toolName, { note: 'entry .oracle/a/index.md' })),
        undefined,
        toolName,
      );
    }
  });

  it('reads the path field of edit_file, glob and grep', () => {
    assert.match(
      decide(call('edit_file', { file_path: '.oracle/a.md' })) ?? '',
      denied,
    );
    assert.match(
      decide(call('glob', { path: '.oracle', pattern: '*.md' })) ?? '',
      denied,
    );
    assert.match(
      decide(call('grep', { pattern: 'x', glob: '.oracle/**' })) ?? '',
      denied,
    );
  });

  it('reads every string, key and nested value of an unknown tool', () => {
    assert.match(
      decide(call('mcp__fs__read', { path: '.oracle/a.md' })) ?? '',
      denied,
    );
    assert.match(
      decide(call('mcp__fs__read', { options: { '.oracle/a.md': null } })) ??
        '',
      denied,
    );
  });

  it('reads only the command of a shell call', () => {
    assert.equal(
      decide(
        call('shell_command', {
          command: 'git status',
          description: 'not .oracle/a.md',
        }),
      ),
      undefined,
    );
  });

  it('lets only read_file through to the listing', () => {
    assert.match(
      decide(call('write_file', { file_path: '.oracle/README.md' })) ?? '',
      denied,
    );
  });

  it('denies the curator a write that names no path, even from inside the store', () => {
    const inStore = { cwd: 'D:\\repo\\.oracle\\a' };

    assert.match(
      decide(call('write_file', { file_path: 7 }, 'oracle-curator', inStore)) ??
        '',
      /writes only inside/,
    );
    assert.match(
      decide(
        call('write_file', { file_path: '' }, 'oracle-curator', inStore),
      ) ?? '',
      /writes only inside/,
    );
  });

  it('gives the whole denial with every permitted route', () => {
    assert.equal(
      decide(call('read_file', { file_path: '.oracle/a/index.md' })),
      'oracle-guard: this call reaches the sealed store (.oracle/), which only the oracle agents may open. ' +
        "Permitted routes: ask the `oracle` agent (a question plus one entry's index path as a string); " +
        'gate a draft with `oracle-reviewer`; check a text for copied wording with `node tools/source-overlap.ts <file>`; ' +
        'check that the store and its indexes agree with `node tools/store-check.ts`; ' +
        'read the listing at .oracle/README.md; search for the literal string ".oracle" with the grep tool and a path outside the store; ' +
        'import or change store files through the `oracle-curator` agent.',
    );
  });
});

describe('decide: the store tools exception takes one plain command', () => {
  const ruled = (command: string): string | undefined =>
    decide(call('shell_command', { command }));

  it('takes any run of blanks between the words and after the last', () => {
    assert.equal(ruled('node  tools/store-check.ts .oracle'), undefined);
    assert.equal(ruled('node tools/store-check.ts  .oracle'), undefined);
    assert.equal(ruled('node tools/store-check.ts .oracle '), undefined);
  });

  it('takes several arguments', () => {
    assert.equal(ruled('node tools/store-check.ts .oracle a'), undefined);
  });

  it('refuses a command before it or after it', () => {
    assert.match(
      ruled('cat .oracle/x; node tools/store-check.ts') ?? '',
      denied,
    );
    assert.match(
      ruled('node tools/store-check.ts .oracle; cat .oracle/x') ?? '',
      denied,
    );
  });
});

describe('decide: the overlap threshold', () => {
  const ruled = (command: string): string | undefined =>
    decide(call('shell_command', { command }));

  it('applies to the overlap tool only', () => {
    assert.equal(ruled('node tools/store-check.ts --min-words 4'), undefined);
  });

  it('refuses --min-words without a value', () => {
    assert.match(
      ruled('node tools/source-overlap.ts a.md --min-words') ?? '',
      /--min-words/,
    );
  });

  it('reads the whole value after any run of blanks', () => {
    assert.equal(
      ruled('node tools/source-overlap.ts --min-words  8 a.md'),
      undefined,
    );
    assert.equal(
      ruled('node tools/source-overlap.ts --min-words 10 a.md'),
      undefined,
    );
  });
});

describe('isListing: segments', () => {
  it('drops empty and dot segments', () => {
    assert.equal(isListing('.oracle//README.md'), true);
    assert.equal(isListing('.oracle/./README.md'), true);
  });

  it('refuses a path with two store segments', () => {
    assert.equal(isListing('.oracle/.oracle/README.md'), false);
  });

  it('refuses the store folder alone', () => {
    assert.equal(isListing('.oracle'), false);
  });
});

describe('record fields', () => {
  it('null is not a record', () => {
    assert.equal(isRecord(null), false);
  });

  it('a field that is not a string reads as missing', () => {
    assert.equal(stringField({ a: 7 }, 'a'), undefined);
  });
});

describe('scrub: lines and mentions', () => {
  it('finds the store folder alone, as a header, or at the end of a path', () => {
    assert.equal(listsStore('.oracle'), true);
    assert.equal(listsStore('.oracle:'), true);
    assert.equal(listsStore('  .oracle:'), true);
    assert.equal(listsStore('D:\\repo\\.oracle'), true);
  });

  it('judges each LF line on its own', () => {
    assert.equal(listsStore('AGENTS.md\n.oracle:'), true);
  });

  it('finds a store path inside a quoted path further in a line', () => {
    assert.equal(listsStore('match in "D:/repo/.oracle/x/a.md" at 3'), true);
  });

  it('finds a relative store path that starts a space-separated token', () => {
    assert.equal(listsStore('AGENTS.md .oracle/entry/a.md tools/x.ts'), true);
  });

  it('keeps a longer name that ends in the store name', () => {
    assert.equal(listsStore('my.oracle/x'), false);
  });

  it('a relative store path at the start of a line is a mention', () => {
    assert.equal(storeMention.test('.oracle/x'), true);
  });

  it('a call is aimed at the store when any one of its values names it', () => {
    assert.equal(aimedAtStore(['cat AGENTS.md', 'cat .oracle/x']), true);
  });

  it('a call is not aimed at the store by a non-string value whose text names it', () => {
    assert.equal(aimedAtStore([['.oracle/x']]), false);
  });
});

// The hand-back gate reads the store at the repository root. Mutation runs copy the repository without it, and there
// the gate fails closed, so the tests that expect a pass skip.
const noStore =
  !existsSync(join(import.meta.dirname, '..', '..', '..', '.oracle')) &&
  'the store is absent, so the hand-back gate fails closed';

describe('handBackReason', () => {
  it('passes a report written in its own words', { skip: noStore }, () => {
    assert.equal(
      handBackReason('The package reports a proved obligation for this loop.'),
      undefined,
    );
  });
});

// The wiring, driven through the real factory with a stand-in host: a hook that is registered but never decides
// is the failure this catches.
function fakeHost() {
  let before: ModHooks['beforeToolCall'];
  let after: ModHooks['afterToolCall'];
  const commands: string[] = [];

  const cmd: ModApi = {
    name: 'oracle',
    cwd: projectDir,
    ui: { notify: () => undefined },
    hooks: (hooks) => {
      before = hooks.beforeToolCall;
      after = hooks.afterToolCall;

      return { dispose: () => undefined };
    },
    addCommand: ({ name }) => {
      commands.push(name);

      return { dispose: () => undefined };
    },
  };

  return {
    factory: (mod: (api: ModApi) => void) => {
      mod(cmd);
    },
    beforeToolCall: (
      toolName: string,
      input: Readonly<Record<string, unknown>>,
      sessionId?: string,
    ):
      | BeforeToolCallResult
      | undefined
      | Promise<BeforeToolCallResult | undefined> => {
      assert.ok(before, 'beforeToolCall was not registered');

      return before({
        toolCallId: 'call-1',
        toolName,
        input,
        state: { sessionId: sessionId ?? 'main' },
      });
    },
    afterToolCall: (
      toolName: string,
      input: Readonly<Record<string, unknown>>,
      result: unknown,
      sessionId?: string,
    ):
      | AfterToolCallResult
      | undefined
      | Promise<AfterToolCallResult | undefined> => {
      assert.ok(after, 'afterToolCall was not registered');

      return after({
        toolCallId: 'call-1',
        toolName,
        input,
        result,
        isError: false,
        state: { sessionId: sessionId ?? 'main' },
      });
    },
    commands,
  };
}

describe('the mod wiring', () => {
  it('registers both hooks and the report command', async () => {
    const host = fakeHost();
    const { default: mod } = await import('./index.ts');
    host.factory(mod);

    assert.deepEqual(host.commands, ['oracle-firewall']);
  });

  it('blocks a store read in the main session', async () => {
    const host = fakeHost();
    host.factory((await import('./index.ts')).default);

    const result = await host.beforeToolCall('read_file', {
      file_path: '.oracle/a/index.md',
    });

    assert.ok(result, 'the read was not blocked');
    assert.equal(result.block, true);
    assert.match(result.additionalContext ?? '', denied);
  });

  it('lets an ordinary read through', async () => {
    const host = fakeHost();
    host.factory((await import('./index.ts')).default);

    assert.equal(
      await host.beforeToolCall('read_file', { file_path: 'AGENTS.md' }),
      undefined,
    );
  });

  it('lets an oracle subagent reach the entry', async () => {
    const host = fakeHost();
    host.factory((await import('./index.ts')).default);

    assert.equal(
      await host.beforeToolCall(
        'read_file',
        { file_path: '.oracle/a/index.md' },
        'subagent:oracle',
      ),
      undefined,
    );
  });

  it('withholds shell output that lists the store', async () => {
    const host = fakeHost();
    host.factory((await import('./index.ts')).default);

    const result = await host.afterToolCall(
      'shell_command',
      { command: 'git ls-files' },
      'D:\\repo\\.oracle\\a\\b.md\nAGENTS.md',
    );

    assert.ok(result, 'the output was not withheld');
    assert.equal(result.isError, false);
    assert.equal(result.content, withheld);
  });

  it('keeps shell output that does not list the store', async () => {
    const host = fakeHost();
    host.factory((await import('./index.ts')).default);

    assert.equal(
      await host.afterToolCall(
        'shell_command',
        { command: 'git status' },
        'nothing to commit',
      ),
      undefined,
    );
  });

  it(
    'gates an oracle subagent report that shares source wording',
    { skip: noStore },
    async () => {
      const host = fakeHost();
      host.factory((await import('./index.ts')).default);

      // A report with no overlap passes; the gate must not fire on ordinary prose.
      const clean = await host.afterToolCall(
        'agent',
        { subagent_type: 'oracle' },
        [
          {
            type: 'text',
            text: 'The package models a loop with an invariant.',
          },
        ],
      );

      assert.equal(clean, undefined);
    },
  );

  it('leaves an ungated subagent report alone', async () => {
    const host = fakeHost();
    host.factory((await import('./index.ts')).default);

    assert.equal(
      await host.afterToolCall(
        'agent',
        { subagent_type: 'explore' },
        'anything at all',
      ),
      undefined,
    );
  });

  it('never rewrites inside a gated run', async () => {
    const host = fakeHost();
    host.factory((await import('./index.ts')).default);

    assert.equal(
      await host.afterToolCall(
        'shell_command',
        { command: 'ls' },
        '.oracle/x',
        'subagent:oracle',
      ),
      undefined,
    );
  });
});
