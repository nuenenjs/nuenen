// Enforcement of the oracle firewall for Command Code. Rules and permitted routes: AGENTS.md, "Oracle firewall".
//
// Two jobs, matching what the Claude Code port did:
//   guard  - deny any call that reaches the sealed store unless an oracle agent makes it (beforeToolCall).
//   scrub  - withhold shell output that lists store paths, and drop store lines from search results, when the call
//            did not aim at the store, in every session but the oracle agents' (afterToolCall).
//   hand-back - a subagent's report arrives as the `agent` or `agent_output` result, so afterToolCall replaces one
//            that shares wording with the store before the driver reads it.

import type { ModApi } from '@commandcode/harness';
import {
  describeRuns,
  findRuns,
  handBackMinWords,
  loadCorpus,
} from '../../../tools/source-overlap.ts';
import {
  agentTypeOfSession,
  decide,
  failedReason,
  type GuardCall,
  isRecord,
  oracleAgents,
  shellTools,
  stringField,
} from './decide.ts';
import { aimedAtStore, keep, listsStore, withheld } from './scrub.ts';

// The report a subagent hands back, from the agent tool's result content.
export function reportText(result: unknown): string {
  if (typeof result === 'string') {
    return result;
  }

  if (Array.isArray(result)) {
    return result
      .flatMap((block: unknown) =>
        isRecord(block) && block['type'] === 'text'
          ? [stringField(block, 'text') ?? '']
          : [],
      )
      .join('\n');
  }

  if (isRecord(result)) {
    const content = result['content'];

    return typeof content === 'string' ? content : reportText(content);
  }

  return '';
}

// The driver reads this in place of the report, so it is addressed to the driver.
export function handBackRefusal(
  runCount: number,
  positions: readonly string[],
): string {
  return [
    `oracle-hand-back: the oracle agent's report shares ${String(runCount)} verbatim run(s) of ${String(handBackMinWords)}+ words with the store,`,
    `at ${positions.join('; ')} (word positions in that report), so the report was withheld.`,
    'Ask the agent again for the whole report with each listed passage in its own words: names of works, concepts, laws and methods are fine, the wording around them is not,',
    'and a passage it cannot say differently becomes "[withheld: source wording]". Do not restate the report from memory.',
  ].join(' ');
}

export function handBackReason(text: string): string | undefined {
  const corpus = loadCorpus(handBackMinWords);
  const runs = findRuns(text, corpus);

  return runs.length === 0
    ? undefined
    : handBackRefusal(runs.length, describeRuns(runs));
}

// The fields that aim each search tool, as the Claude Code scrub reads them for Glob and Grep.
const searchFields: Readonly<Record<string, readonly string[]>> = {
  glob: ['path', 'pattern'],
  grep: ['path', 'glob'],
  read_directory: ['path'],
};

// A search result without its store lines, or undefined when it has none.
function keptLines(
  result: unknown,
): { readonly content: string; readonly isError: false } | undefined {
  const lines = reportText(result).split('\n');
  const kept = lines.filter(keep);

  return kept.length === lines.length
    ? undefined
    : { content: kept.join('\n'), isError: false };
}

// A subagent report the driver reads: a foreground oracle agent's `agent` result, or any `agent_output` result,
// which carries a background run's report and names no subagent type in its input.
function handsBack(toolName: string, input: unknown): boolean {
  if (toolName === 'agent_output') {
    return true;
  }

  const subagentType = isRecord(input)
    ? stringField(input, 'subagent_type')
    : undefined;

  return toolName === 'agent' && oracleAgents.has(subagentType ?? '');
}

// The mod with its hand-back check passed in, so a test can stand in for the store.
export function oracleMod(
  check: (text: string) => string | undefined,
): (cmd: ModApi) => void {
  return (cmd) => {
    register(cmd, check);
  };
}

export default oracleMod(handBackReason);

function register(
  cmd: ModApi,
  check: (text: string) => string | undefined,
): void {
  const projectDir = cmd.cwd;

  cmd.hooks({
    beforeToolCall({ toolName, input, state }, ctx) {
      const call: GuardCall = {
        toolName,
        toolInput: isRecord(input) ? input : {},
        agentType: agentTypeOfSession(state.sessionId),
        cwd: ctx?.cwd ?? projectDir,
        projectDir,
      };

      try {
        const reason = decide(call);

        return reason === undefined
          ? undefined
          : { block: true, additionalContext: reason };
      } catch (error) {
        return {
          block: true,
          additionalContext: failedReason(
            error instanceof Error ? error.message : String(error),
          ),
        };
      }
    },

    afterToolCall({ toolName, input, result, state }) {
      // An oracle agent's own reads are the guard's to allow; nothing inside a gated run is rewritten.
      if (oracleAgents.has(agentTypeOfSession(state.sessionId) ?? '')) {
        return undefined;
      }

      // shell_output returns a background shell's output; its input names no command.
      if (shellTools.has(toolName) || toolName === 'shell_output') {
        const command = isRecord(input)
          ? (stringField(input, 'command') ?? '')
          : '';

        // A call aimed at the store is the guard's to allow or deny.
        if (aimedAtStore([command])) {
          return undefined;
        }

        return listsStore(reportText(result))
          ? { content: withheld, isError: false }
          : undefined;
      }

      const searched = searchFields[toolName];

      if (searched !== undefined) {
        const values = isRecord(input)
          ? searched.map((field) => input[field])
          : [];

        return aimedAtStore(values) ? undefined : keptLines(result);
      }

      if (!handsBack(toolName, input)) {
        return undefined;
      }

      const text = reportText(result);

      if (text === '') {
        return undefined;
      }

      try {
        const reason = check(text);

        return reason === undefined
          ? undefined
          : { content: reason, isError: false };
      } catch (error) {
        // Fails closed: an unchecked report is never handed to the driver as if it were clean.
        return {
          content: [
            'oracle-hand-back: the gate failed, so the report was withheld.',
            `Reason: ${error instanceof Error ? error.message : String(error)}.`,
            'Run the agent again once the gate works; do not restate the report from memory.',
          ].join(' '),
          isError: false,
        };
      }
    },
  });

  cmd.addCommand({
    name: 'oracle-firewall',
    description:
      'Report which oracle firewall parts are active in this session',
    handler: () => ({
      message: [
        'oracle firewall (Command Code)',
        `project: ${projectDir}`,
        `guard: active; gated agents: ${[...oracleAgents].join(', ')}`,
        `hand-back threshold: ${String(handBackMinWords)} words; checks oracle agent results and every agent_output result`,
      ].join('\n'),
    }),
  });
}
