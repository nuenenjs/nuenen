// Enforcement of the oracle firewall for Command Code. Rules and permitted routes: AGENTS.md, "Oracle firewall".
//
// Two jobs, matching what the Claude Code port did:
//   guard  - deny any call that reaches the sealed store unless an oracle agent makes it (beforeToolCall).
//   scrub  - withhold shell output that lists store paths when the call did not aim at the store (afterToolCall).
//
// A third job is stronger here than in Claude Code. There a subagent reported through a dedicated tool or its
// last message, and a hook had to intercept that hand-back. Here a subagent's report arrives as the `agent`
// tool's result, so afterToolCall can replace it before the driver ever reads it.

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
  stringField,
} from './decide.ts';
import { aimedAtStore, listsStore, withheld } from './scrub.ts';

const gatedAgents: ReadonlySet<string> = new Set([
  'oracle',
  'oracle-reviewer',
  'oracle-curator',
]);

const shellTools: ReadonlySet<string> = new Set([
  'shell_command',
  'powershell',
  'monitor_command',
]);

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

export function handBackReason(text: string): string | undefined {
  const corpus = loadCorpus(handBackMinWords);
  const runs = findRuns(text, corpus);

  if (runs.length === 0) {
    return undefined;
  }

  return [
    `oracle-hand-back: your report shares ${String(runs.length)} verbatim run(s) of ${String(handBackMinWords)}+ words with the store,`,
    `at ${describeRuns(runs).join('; ')} (word positions in your report). Nothing was delivered.`,
    'Rewrite each listed passage in your own words and send the whole report again. Names of works, concepts, laws and methods are fine; the wording around them is not.',
    'If a passage cannot be said differently, replace it with "[withheld: source wording]".',
  ].join(' ');
}

export default function (cmd: ModApi): void {
  const projectDir = cmd.cwd;
  const cwd = cmd.cwd;

  cmd.hooks({
    beforeToolCall({ toolName, input, state }) {
      const call: GuardCall = {
        toolName,
        toolInput: isRecord(input) ? input : {},
        agentType: agentTypeOfSession(state.sessionId),
        cwd,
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
      if (agentTypeOfSession(state.sessionId) !== undefined) {
        return undefined;
      }

      if (shellTools.has(toolName)) {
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

      if (toolName !== 'agent' || !isRecord(input)) {
        return undefined;
      }

      const subagentType = stringField(input, 'subagent_type');

      if (subagentType === undefined || !gatedAgents.has(subagentType)) {
        return undefined;
      }

      const text = reportText(result);

      if (text === '') {
        return undefined;
      }

      try {
        const reason = handBackReason(text);

        return reason === undefined
          ? undefined
          : { content: reason, isError: false };
      } catch (error) {
        // Fails closed: an unchecked report is never handed to the driver as if it were clean.
        return {
          content: [
            'oracle-hand-back: the gate failed, so nothing was delivered.',
            `Reason: ${error instanceof Error ? error.message : String(error)}.`,
            'Tell the driver the gate failed; do not restate the report from memory.',
          ].join(' '),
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
        `guard: active; gated agents: ${[...gatedAgents].join(', ')}`,
        `hand-back threshold: ${String(handBackMinWords)} words`,
        'Back-ground `agent` runs return an id, not the report, so they pass the hand-back gate unchecked.',
      ].join('\n'),
    }),
  });
}
