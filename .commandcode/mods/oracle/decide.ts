// What the firewall decides for one tool call, kept apart from the mod so node:test covers it.
// Rules and permitted routes: AGENTS.md, "Oracle firewall".

import { win32 } from 'node:path';

// Same pattern as ./scrub.ts; a test guards the copy.
export const storePath = /(?<![A-Za-z0-9_-])\.oracle(?![A-Za-z0-9_-])/i;

const readers: ReadonlySet<string> = new Set(['oracle', 'oracle-reviewer']);
const curators: ReadonlySet<string> = new Set(['oracle-curator']);
const oracleAgents: ReadonlySet<string> = new Set([...readers, ...curators]);
const readerTools: ReadonlySet<string> = new Set(['read_file', 'glob']);
const shellTools: ReadonlySet<string> = new Set([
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
  'run_command',
]);
// Arguments are separated by spaces or tabs only: a newline or a shell operator would start a second command.
const storeTools =
  /^node[ \t]+tools[\\/](?:source-overlap|store-check)\.ts(?:[ \t]+[^\s|;&<>`$()]+)*[ \t]*$/;

const pathFields: Readonly<Record<string, readonly string[]>> = {
  read_file: ['file_path', 'paths'],
  write_file: ['file_path'],
  edit_file: ['file_path'],
  glob: ['path', 'pattern'],
  grep: ['path', 'glob'],
};

const deniedReason = [
  'oracle-guard: this call reaches the sealed store (.oracle/), which only the oracle agents may open.',
  "Permitted routes: ask the `oracle` agent (a question plus one entry's index path as a string);",
  'gate a draft with `oracle-reviewer`; check a text for copied wording with `node tools/source-overlap.ts <file>`;',
  'check that the store and its indexes agree with `node tools/store-check.ts`;',
  'read the listing at .oracle/README.md; search for the literal string ".oracle" with the grep tool and a path outside the store;',
  'import or change store files through the `oracle-curator` agent.',
].join(' ');

const curatorWriteReason =
  'oracle-guard: the oracle-curator writes only inside the sealed store (.oracle/). A file it wrote anywhere else would carry store text to other agents.';

const lowThresholdReason =
  "oracle-guard: run `node tools/source-overlap.ts` with `--min-words` 6 or more. A lower threshold turns the tool into a probe of the source's wording.";

// Fails closed: a guard that cannot decide denies the call rather than letting it through.
export function failedReason(message: string): string {
  return `oracle-guard: the guard failed (${message}), so the call was denied.`;
}

// The fields of a tool call the guard reads.
export interface GuardCall {
  readonly toolName: string;
  readonly toolInput: Readonly<Record<string, unknown>>;
  // The subagent type a run belongs to; undefined in the main session.
  readonly agentType: string | undefined;
  readonly cwd: string;
  // The project directory the store and the tools are found under.
  readonly projectDir: string;
}

export function isRecord(
  value: unknown,
): value is Readonly<Record<string, unknown>> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function stringField(
  record: Readonly<Record<string, unknown>>,
  key: string,
): string | undefined {
  const value = record[key];

  return typeof value === 'string' ? value : undefined;
}

// A command-code subagent runs with the session id `subagent:<name>`, which names its type.
export function agentTypeOfSession(sessionId: unknown): string | undefined {
  if (typeof sessionId !== 'string' || !sessionId.startsWith('subagent:')) {
    return undefined;
  }

  const name = sessionId.slice('subagent:'.length);

  return name === '' ? undefined : name;
}

// The listing is readable by anyone: a path whose only store segment is followed by README.md alone.
export function isListing(path: string): boolean {
  const segments = path
    .split(/[\\/]/)
    .filter((segment) => segment !== '' && segment !== '.');

  return (
    segments.filter((segment) => segment.toLowerCase() === '.oracle').length ===
      1 &&
    segments.at(-2)?.toLowerCase() === '.oracle' &&
    segments.at(-1)?.toLowerCase() === 'readme.md'
  );
}

function strings(value: unknown): readonly string[] {
  if (typeof value === 'string') {
    return [value];
  }

  if (Array.isArray(value)) {
    return value.flatMap(strings);
  }

  if (!isRecord(value)) {
    return [];
  }

  return Object.entries(value).flatMap(([key, item]) => [
    key,
    ...strings(item),
  ]);
}

function targets(call: GuardCall): readonly string[] {
  if (shellTools.has(call.toolName)) {
    return [stringField(call.toolInput, 'command') ?? ''];
  }

  const fields = pathFields[call.toolName];

  if (fields !== undefined) {
    return fields.map((field) => strings(call.toolInput[field]).join('\n'));
  }

  return messageTools.has(call.toolName) ? [] : strings(call.toolInput);
}

// Below six words the overlap tool's hit positions let a caller test candidate wording against the source.
function lowThreshold(command: string): boolean {
  return (
    command.includes('source-overlap') &&
    [...command.matchAll(/--min-words(?:[ \t]+(\S*))?/g)].some(
      ([, value]) => !(Number(value) >= 6 && Number.isInteger(Number(value))),
    )
  );
}

// Windows path rules on every host, compared case-insensitively, as the Windows file systems this project runs on are.
function sameDir(left: string, right: string): boolean {
  return (
    win32.resolve(left).toLowerCase() === win32.resolve(right).toLowerCase()
  );
}

// The reason to deny the call, or undefined to let it run.
export function decide(call: GuardCall): string | undefined {
  const agentType = call.agentType ?? '';
  const command = stringField(call.toolInput, 'command') ?? '';

  if (shellTools.has(call.toolName) && lowThreshold(command)) {
    return lowThresholdReason;
  }

  // Inside means below this project's store folder, compared case-insensitively as Windows paths are.
  if (curators.has(agentType) && writeTools.has(call.toolName)) {
    const store = `${win32.resolve(call.projectDir, '.oracle').toLowerCase()}\\`;
    const inside = (path: string): boolean =>
      path !== '' &&
      win32.resolve(call.cwd, path).toLowerCase().startsWith(store);

    return targets(call).every(inside) ? undefined : curatorWriteReason;
  }

  if (
    curators.has(agentType) ||
    (readers.has(agentType) && readerTools.has(call.toolName))
  ) {
    return undefined;
  }

  if (
    call.toolName === 'read_file' &&
    isListing(stringField(call.toolInput, 'file_path') ?? '')
  ) {
    return undefined;
  }

  // The tool paths are relative, so the exception holds only where they resolve to this project's tools.
  if (
    shellTools.has(call.toolName) &&
    sameDir(call.cwd, call.projectDir) &&
    storeTools.test(command)
  ) {
    return undefined;
  }

  return targets(call).some((value) => storePath.test(value))
    ? deniedReason
    : undefined;
}

export function isGatedAgent(agentType: string | undefined): boolean {
  return oracleAgents.has(agentType ?? '');
}
