// What the firewall decides for one tool call, kept apart from the mod so node:test covers it.
// The rules are the Claude Code guard's; this file maps Command Code's tool names and fields onto them.
// Rules and permitted routes: AGENTS.md, "Oracle firewall".

import {
  curators,
  curatorWriteReason,
  deniedReason,
  isListing,
  lowThreshold,
  lowThresholdReason,
  readers,
  runsStoreTool,
  storePath,
  stringField,
  strings,
} from '../../../.claude/mods/oracle-guard/hooks/decide.ts';
import { resolvePath } from '../../../.claude/mods/oracle-guard/hooks/paths.ts';

export {
  failedReason,
  isListing,
  isRecord,
  oracleAgents,
  storePath,
  stringField,
} from '../../../.claude/mods/oracle-guard/hooks/decide.ts';

const readerTools: ReadonlySet<string> = new Set(['read_file', 'glob']);
export const shellTools: ReadonlySet<string> = new Set([
  'shell_command',
  'powershell',
  'monitor_command',
]);
const writeTools: ReadonlySet<string> = new Set(['write_file', 'edit_file']);
// Free text in these carries an index path on the permitted route (a brief, a task note), so it is not inspected.
const messageTools: ReadonlySet<string> = new Set([
  'agent',
  'activate_skill',
  'task_create',
  'task_update',
]);

// A tool missing here has every string read, keys included: read_file, glob and read_directory hold no free text,
// and Command Code may rename a field such as `path` after the guard has run.
const pathFields: Readonly<Record<string, readonly string[]>> = {
  write_file: ['file_path'],
  edit_file: ['file_path'],
  // The pattern is a search for text, which may name the store on the permitted route.
  grep: ['path', 'glob'],
  // A slash command and its arguments.
  run_command: ['command'],
};

// The fields of a tool call the guard reads.
export interface GuardCall {
  readonly toolName: string;
  readonly toolInput: Readonly<Record<string, unknown>>;
  // The subagent type a run belongs to; undefined in the main session.
  readonly agentType: string | undefined;
  // The session's working directory.
  readonly cwd: string;
  // The project directory the store and the tools are found under.
  readonly projectDir: string;
}

// A command-code subagent runs with the session id `subagent:<name>`, which names its type.
export function agentTypeOfSession(sessionId: unknown): string | undefined {
  if (typeof sessionId !== 'string' || !sessionId.startsWith('subagent:')) {
    return undefined;
  }

  const name = sessionId.slice('subagent:'.length);

  return name === '' ? undefined : name;
}

function targets(call: GuardCall): readonly string[] {
  // A shell call's working folder and arguments (cwd, directory, args) reach files as its command does.
  if (shellTools.has(call.toolName)) {
    return Object.entries(call.toolInput).flatMap(([key, value]) =>
      key === 'description' ? [] : strings(value),
    );
  }

  const fields = pathFields[call.toolName];

  if (fields !== undefined) {
    return fields.map((field) => strings(call.toolInput[field]).join('\n'));
  }

  return messageTools.has(call.toolName) ? [] : strings(call.toolInput);
}

// Where a shell call runs: the folders its input names, resolved against the session's, or the session's own.
function workDirs(call: GuardCall): readonly string[] {
  const named = ['cwd', 'directory'].flatMap(
    (key) => stringField(call.toolInput, key) ?? [],
  );

  return named.length === 0
    ? [call.cwd]
    : named.map((dir) => resolvePath(call.cwd, dir));
}

// The reason to deny the call, or undefined to let it run.
export function decide(call: GuardCall): string | undefined {
  const agentType = call.agentType ?? '';
  // monitor_command passes its arguments apart from the command; both rules read them as one line.
  const command = [
    stringField(call.toolInput, 'command') ?? '',
    ...strings(call.toolInput['args']),
  ].join(' ');

  if (shellTools.has(call.toolName) && lowThreshold(command)) {
    return lowThresholdReason;
  }

  // Inside means below this project's store folder, compared case-insensitively as Windows paths are.
  if (curators.has(agentType) && writeTools.has(call.toolName)) {
    const store = `${resolvePath(call.projectDir, '.oracle').toLowerCase()}\\`;
    const inside = (path: string): boolean =>
      path !== '' &&
      resolvePath(call.cwd, path).toLowerCase().startsWith(store);

    return targets(call).every(inside) ? undefined : curatorWriteReason;
  }

  if (
    curators.has(agentType) ||
    (readers.has(agentType) && readerTools.has(call.toolName))
  ) {
    return undefined;
  }

  if (
    shellTools.has(call.toolName) &&
    workDirs(call).every((dir) => runsStoreTool(command, dir, call.projectDir))
  ) {
    return undefined;
  }

  // read_file may open the listing, but only where every path it names is the listing.
  const listing = (value: string): boolean =>
    call.toolName === 'read_file' && isListing(value);

  return targets(call).some((value) => storePath.test(value) && !listing(value))
    ? deniedReason
    : undefined;
}
