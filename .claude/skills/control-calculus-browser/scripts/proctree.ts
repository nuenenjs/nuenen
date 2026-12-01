// The process tree a control skill's run started: record it, keep it after a parent exits, and stop it by PID.
// Byte-copied into every control skill beside fingerprint.ts; never edited there. Contract:
// lars-create-verification references/generated-skill.md, "Process trees".
// Windows reads one Win32_Process query through PowerShell; Linux and macOS read `ps`; other platforms throw.
// Nothing here prints: callers print `describe(record)`, which escapes the command line.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { asRecord, printable } from './fingerprint.ts';

/**
 * One process as recorded: `start` is when it started, in milliseconds since the epoch (whole seconds from `ps`).
 * PID plus start names one process; a PID alone can belong to another process once the first exits.
 */
export interface ProcRecord {
  readonly pid: number;
  readonly ppid: number;
  readonly start: number;
  /** null when the system would not say */
  readonly commandLine: string | null;
}

/**
 * Why `stop` left a record alone: `reused` its PID now belongs to a process with another start time or command
 * line; `shared` it is a shared service; `caller` it is the process running `stop`; `survived` it was still running
 * after the last round.
 */
export type RefusedReason = 'reused' | 'shared' | 'caller' | 'survived';

export interface StopResult {
  /** matched and stopped by this call */
  readonly stopped: ProcRecord[];
  /** already exited, or exited without being stopped here */
  readonly gone: ProcRecord[];
  /** never stopped */
  readonly refused: (ProcRecord & { readonly reason: RefusedReason })[];
}

export interface StopOptions {
  /** the live process table; defaults to `processTable` */
  readonly table?: () => readonly ProcRecord[];
  /** stops each record's PID alone; by default a forced stop that, on Windows, first checks the PID's start time
   * again on the process itself */
  readonly kill?: (records: readonly ProcRecord[]) => void;
  /** waits between rounds */
  readonly pause?: (ms: number) => void;
  /** at most this many rounds; default 10 */
  readonly rounds?: number;
}

export interface SnapshotOptions {
  readonly table?: () => readonly ProcRecord[];
  readonly notBefore?: number;
  readonly notAfter?: number;
}

// Shared services a run may start but never owns: other sessions in the checkout use them. Matched on the
// command line only to leave them out; never to stop anything. Nx spawns its daemon as
// `node <nx>/src/daemon/server/start.js` up to Nx 22 and `node <nx>/dist/src/daemon/server/start.js` from Nx 23
// (src/daemon/client/client.js in each).
export const sharedServices = [/[\\/]nx[\\/](?:dist[\\/])?src[\\/]daemon[\\/]server[\\/]start\.js(?![\w.])/i];

// A fixed query: no value from a caller or a state file is ever put into it.
const query =
  "[Console]::OutputEncoding = [Text.Encoding]::UTF8; Get-CimInstance Win32_Process | Select-Object ProcessId,ParentProcessId,@{n='Start';e={if ($_.CreationDate) { ([DateTimeOffset]$_.CreationDate).ToUnixTimeMilliseconds() } else { $null }}},CommandLine | ConvertTo-Json -Compress";

/**
 * Whether the command line is a shared service's.
 */
export function isSharedService(commandLine: string | null): boolean {
  return commandLine !== null && sharedServices.some((pattern) => pattern.test(commandLine));
}

/**
 * Whether the live process `row` (the one with the record's PID, if any) is the recorded one: same PID, start time
 * and command line.
 */
export function matches(record: ProcRecord, row: ProcRecord | undefined): boolean {
  return row !== undefined && row.pid === record.pid && row.start === record.start && row.commandLine === record.commandLine;
}

/**
 * A short line for a terminal: the PID and the first 120 characters of the command line, escaped.
 */
export function describe(record: ProcRecord): string {
  return `PID ${String(record.pid)} (${printable((record.commandLine ?? 'command line unknown').slice(0, 120))})`;
}

function fromWindows(row: unknown): ProcRecord | null {
  const fields = asRecord(row);

  if (fields === null) {
    return null;
  }

  const { ProcessId: pid, ParentProcessId: ppid, Start: start, CommandLine: commandLine } = fields;

  if (typeof pid !== 'number' || typeof ppid !== 'number' || typeof start !== 'number') {
    return null;
  }

  return { pid, ppid, start, commandLine: typeof commandLine === 'string' ? commandLine : null };
}

/**
 * The rows of `ps -A -o pid= -o ppid= -o lstart= -o args=` under LC_ALL=C.
 */
export function parsePs(text: string): ProcRecord[] {
  return text.split('\n').flatMap((line) => {
    const found = /^\s*(\d+)\s+(\d+)\s+(\w{3}\s+\w{3}\s+\d{1,2}\s+\d{2}:\d{2}:\d{2}\s+\d{4})\s?(.*)$/.exec(line);
    const start = found === null ? NaN : Date.parse(found[3] ?? '');

    return found !== null && Number.isFinite(start)
      ? [{ pid: Number(found[1]), ppid: Number(found[2]), start, commandLine: found[4] ?? null }]
      : [];
  });
}

/**
 * Runs a PowerShell command on Windows and returns its standard output: PowerShell 7 or Windows PowerShell, by
 * absolute path only, since a program found through PATH or the working directory could be planted by a repository.
 */
function powershell(command: string): string {
  const pwsh = join(process.env['ProgramFiles'] ?? 'C:\\Program Files', 'PowerShell', '7', 'pwsh.exe');
  const shell = existsSync(pwsh)
    ? pwsh
    : join(process.env['SystemRoot'] ?? 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
  const result = spawnSync(shell, ['-NoProfile', '-NonInteractive', '-Command', command], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    timeout: 60_000,
    windowsHide: true,
  });

  if (result.error || result.status !== 0) {
    throw new Error(`PowerShell failed: ${printable(result.error?.message ?? result.stderr.trim())}`);
  }

  return result.stdout;
}

/**
 * Every live process, from one query.
 */
export function processTable(): ProcRecord[] {
  if (process.platform === 'win32') {
    const text = powershell(query).trim();

    return text === '' ? [] : [JSON.parse(text)].flat().flatMap((row) => fromWindows(row) ?? []);
  }

  if (process.platform === 'linux' || process.platform === 'darwin') {
    const ps = ['/bin/ps', '/usr/bin/ps'].find((path) => existsSync(path));

    if (ps === undefined) {
      throw new Error('process query failed: no /bin/ps or /usr/bin/ps');
    }

    // -ww: never cut the command line to the terminal width, or a shared service's path could be lost.
    const result = spawnSync(ps, ['-ww', '-A', '-o', 'pid=', '-o', 'ppid=', '-o', 'lstart=', '-o', 'args='], {
      encoding: 'utf8',
      env: { ...process.env, LC_ALL: 'C' },
      maxBuffer: 64 * 1024 * 1024,
      timeout: 60_000,
    });

    if (result.error || result.status !== 0) {
      throw new Error(`process query failed: ${printable(result.error?.message ?? result.stderr.trim())}`);
    }

    return parsePs(result.stdout);
  }

  throw new Error(`process trees are not supported on ${process.platform}; only win32, linux and darwin`);
}

/**
 * The live processes below `roots` (live rows) in `rows`, the roots excluded. A child counts only when it started
 * no earlier than its parent, so a process whose parent PID was reused is never taken in; a shared service and
 * everything below it are left out.
 */
function below(rows: readonly ProcRecord[], roots: readonly ProcRecord[]): ProcRecord[] {
  const tree = new Map<number, ProcRecord>(roots.map((row) => [row.pid, row]));
  const found: ProcRecord[] = [];
  let grew = true;

  while (grew) {
    grew = false;

    rows.forEach((row) => {
      const parent = tree.get(row.ppid);

      if (parent !== undefined && !tree.has(row.pid) && row.start >= parent.start && !isSharedService(row.commandLine)) {
        tree.set(row.pid, row);
        found.push(row);
        grew = true;
      }
    });
  }

  return found;
}

/**
 * The live tree under a process: the root and every descendant, shared services left out.
 * `root` is a PID only right after the caller spawned it; otherwise the recorded root, and a live process that does
 * not match it (another start time or command line) gives an empty tree. With a PID root, `notBefore` and
 * `notAfter` are both required: `Date.now()` taken just before the spawn and just after it returned. A process
 * holding the PID that started outside that window (a second of slack before it for whole-second `ps` times, 50 ms
 * after it) is not the spawned one, whose PID was reused, and gives an empty tree.
 */
export function snapshot(root: number | ProcRecord, { table = processTable, notBefore, notAfter }: SnapshotOptions = {}): ProcRecord[] {
  if (typeof root === 'number' && (notBefore === undefined || notAfter === undefined)) {
    throw new TypeError('snapshot(<PID>) needs notBefore and notAfter, the times just before and after the spawn');
  }

  const rows = table();
  const pid = typeof root === 'number' ? root : root.pid;
  const live = rows.find((row) => row.pid === pid);

  if (
    live === undefined ||
    (typeof root === 'number'
      ? live.start < (notBefore ?? 0) - 1000 || live.start > (notAfter ?? 0) + 50
      : !matches(root, live)) ||
    isSharedService(live.commandLine)
  ) {
    return [];
  }

  return [live, ...below(rows, [live])];
}

/**
 * The union of two lists of records, keyed by PID and start time, so a process seen once stays recorded after it
 * or its parent exits. Shared services are dropped.
 */
export function merge(recorded: readonly ProcRecord[], live: readonly ProcRecord[]): ProcRecord[] {
  const all = new Map(
    [...recorded, ...live]
      .filter((record) => !isSharedService(record.commandLine))
      .map((record) => [`${String(record.pid)}@${String(record.start)}`, record] as const),
  );

  return [...all.values()];
}

/**
 * A forced stop of each record's PID alone, never its tree. On Windows one PowerShell call opens each process by
 * PID, compares its start time with the record once more, and stops it only when they are equal, so a PID reused
 * since the last table read is left alone. Only numbers enter that command.
 */
function forceKill(records: readonly ProcRecord[]): void {
  const targets = records.filter((record) => Number.isSafeInteger(record.pid) && Number.isSafeInteger(record.start));

  if (targets.length === 0) {
    return;
  }

  if (process.platform === 'win32') {
    const pairs = targets.flatMap((record) => [record.pid, record.start]).join(',');

    try {
      // `$p.Handle` opens one handle that the start-time check and Kill() then share; while it is open, Windows
      // cannot hand the PID to another process.
      powershell(
        `$t = @(${pairs}); for ($i = 0; $i -lt $t.Count; $i += 2) { try { $p = [Diagnostics.Process]::GetProcessById($t[$i]); $null = $p.Handle; if (([DateTimeOffset]$p.StartTime).ToUnixTimeMilliseconds() -eq $t[$i + 1]) { $p.Kill() } } catch {} }`,
      );
    } catch {
      // A failed call stops nothing; the next table read reports each record as stopped, gone or survived.
    }

    return;
  }

  // ponytail: on Linux and macOS the PID is not checked again between the table read and the signal; PIDs there
  // are handed out in order, so a reuse inside that window needs the PID space to wrap.
  targets.forEach((record) => {
    try {
      process.kill(record.pid, 'SIGKILL');
    } catch {
      // Exited already; the next round sees it gone.
    }
  });
}

function sleep(ms: number): void {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

/**
 * The PIDs of the calling process and its live ancestors, each parent no younger than its child.
 */
function callerChain(rows: ReadonlyMap<number, ProcRecord>): Set<number> {
  const chain = new Set([process.pid]);

  for (let row = rows.get(process.pid); row !== undefined; ) {
    const parent = rows.get(row.ppid);

    if (parent === undefined || parent.start > row.start || chain.has(parent.pid)) {
      break;
    }

    chain.add(parent.pid);
    row = parent;
  }

  return chain;
}

/**
 * Stops every record whose live process still matches it (PID, start time and command line), children before
 * parents, by PID and never by name. Each round reads the table again, takes in live children of matched records
 * that started since, and stops only records with no live child left. The calling process and its ancestors are
 * never stopped, nor anything reached only through them.
 */
export function stop(
  records: readonly ProcRecord[],
  { table = processTable, kill = forceKill, pause = sleep, rounds = 10 }: StopOptions = {},
): StopResult {
  const result: StopResult = { stopped: [], gone: [], refused: [] };
  const active = new Map<string, ProcRecord>();
  const killed = new Set<string>();
  const key = (record: ProcRecord): string => `${String(record.pid)}@${String(record.start)}`;
  const first = new Map(table().map((row) => [row.pid, row]));
  const caller = callerChain(first);

  merge([], records).forEach((record) => {
    const row = first.get(record.pid);

    if (row === undefined) {
      result.gone.push(record);
    } else if (!matches(record, row)) {
      result.refused.push({ ...record, reason: 'reused' });
    } else if (caller.has(record.pid)) {
      result.refused.push({ ...record, reason: 'caller' });
    } else {
      active.set(key(record), record);
    }
  });

  // merge() drops shared services; a running one is reported here so the caller sees why it stays running.
  const services = new Map(records.filter((record) => isSharedService(record.commandLine)).map((record) => [key(record), record]));

  services.forEach((service) => {
    if (matches(service, first.get(service.pid))) {
      result.refused.push({ ...service, reason: 'shared' });
    } else {
      result.gone.push(service);
    }
  });

  for (let round = 0; round < rounds && active.size > 0; round += 1) {
    const rows = round === 0 ? [...first.values()] : table();
    const byPid = new Map(rows.map((row) => [row.pid, row]));

    active.forEach((record, id) => {
      if (!matches(record, byPid.get(record.pid))) {
        active.delete(id);
        (killed.has(id) ? result.stopped : result.gone).push(record);
      }
    });
    below(
      rows.filter((row) => !caller.has(row.pid)),
      [...active.values()],
    ).forEach((child) => {
      if (!active.has(key(child))) {
        active.set(key(child), child);
      }
    });

    // A record is a parent only of a record that started no earlier than it, as in below(): a stale PPID that now
    // names a younger record must not keep both waiting.
    const all = [...active.values()];
    const leaves = all.filter((record) => !all.some((child) => child.ppid === record.pid && child.start >= record.start && child !== record));

    kill(leaves);
    leaves.forEach((leaf) => {
      killed.add(key(leaf));
    });

    if (leaves.length > 0) {
      pause(200);
    }
  }

  const rows = new Map(active.size === 0 ? [] : table().map((row) => [row.pid, row]));

  active.forEach((record, id) => {
    if (matches(record, rows.get(record.pid))) {
      result.refused.push({ ...record, reason: 'survived' });
    } else {
      (killed.has(id) ? result.stopped : result.gone).push(record);
    }
  });

  return result;
}
