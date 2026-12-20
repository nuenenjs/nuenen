// @ts-check
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  closeSync,
  existsSync,
  lstatSync,
  mkdirSync,
  openSync,
  readFileSync,
  realpathSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { createServer } from 'node:net';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { asRecord, findRoot, mapFresh } from './fingerprint.ts';
import { describe, merge, snapshot, stop } from './proctree.ts';

// The launcher: `up` runs this file again as `__serve <vitest> <args>`, detached, with the log as stdout and
// stderr. Nothing may parse flags or read state before this block, or the server's arguments would be rejected.
if (process.argv[2] === '__serve') {
  const server = spawn(process.execPath, process.argv.slice(3), {
    stdio: 'inherit',
    windowsHide: true,
  });
  server.on('error', (error) => {
    console.error(`[ERROR] the server did not start: ${error.message}`);
    process.exit(1);
  });
  server.on('exit', (code) => process.exit(code ?? 1));
} else {
  // One event-loop turn later the module has finished evaluating, so the constants below are initialised.
  setImmediate(() => {
    main().catch((/** @type {unknown} */ error) => {
      console.error(
        `[ERROR] ${error instanceof Error ? error.message : String(error)}; rerun with --help for usage`,
      );
      process.exitCode = 2;
    });
  });
}

/**
 * @typedef {import('./proctree.ts').ProcRecord} ProcRecord
 * @typedef {{ name: string, port: number, kind: 'derived' | 'fixed' | 'external', reason?: string }} PortEntry
 * @typedef {{
 *   version: 1, flow: string, session: string, pid: number, startedAt: string, command: string[],
 *   slot: number | 'os' | 'set', ports: PortEntry[], url: string, cdpUrl: string, file: string,
 *   evidenceDir: string, logFile: string, resultsFile: string, tree: ProcRecord[]
 * }} State
 * @typedef {{ name: string, status: 'pass' | 'fail' | 'warn' | 'skip', detail: string }} Check
 */

const skillName = 'control-calculus-browser';
const envPrefix = 'CONTROL_CALCULUS_BROWSER';
const skillDir = fileURLToPath(new URL('..', import.meta.url));
const packageDir = 'packages/calculus';
const browserConfig = 'vitest.browser.config.ts';
/** Slot 0 holds the documented ports; slot n adds 10 * n to each. */
const basePorts = { api: 63315, cdp: 63316 };
const slotStep = 10;
const worktreeSlots = 40;
const maxSlots = 10;
const readyTimeoutMs = 120_000;
/** `--port <name>=<N>` names, the main port first. */
const portNames = /** @type {const} */ (['api', 'cdp']);

const usage = `usage: node .claude/skills/${skillName}/scripts/control.mjs <command> [flags]

Runs ONE test file of calculus's Vitest browser project (Chromium, headless) in watch mode and keeps
the browser open, so the result, the console and the runner page can be read.

Commands:
  up --file <test file>   start Vitest in watch mode on one test file of packages/calculus/src
                          (repository- or package-relative path ending in .test.ts); waits for the
                          first run to finish
  doctor                  is the instance worth driving? one line per check
  info                    URL, CDP endpoint, ports, PID, process tree, flow, session, evidence paths
  down                    close the run's playwright-cli session, stop the recorded process tree,
                          remove the state file; keeps the evidence directory

Flags:
  --file <path>           (up) the one test file to run; required
  --port <N>              (up) the api port (the main port)
  --port <name>=<N>       (up) set a port by name: api, cdp; repeatable
  --url <url>             (doctor) check that URL instead of the recorded instance; skips ownership
  --json                  one JSON object on stdout
  --help                  this text

Environment (set on the one command, never exported):
  ${envPrefix}_API_PORT, ${envPrefix}_CDP_PORT   set a port; --port wins

Exit codes: 0 done or healthy, 1 not healthy, 2 refused or could not run.`;

/**
 * @param {string[]} argv
 * @returns {{ command: string | undefined, file: string | undefined, url: string | undefined,
 *   json: boolean, help: boolean, ports: Map<string, number> }}
 */
export function parseArgs(argv) {
  /** @type {Map<string, number>} */
  const ports = new Map();
  /** @type {{ command: string | undefined, file: string | undefined, url: string | undefined, json: boolean, help: boolean, ports: Map<string, number> }} */
  const parsed = {
    command: undefined,
    file: undefined,
    url: undefined,
    json: false,
    help: false,
    ports,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i] ?? '';

    if (arg === '--json') {
      parsed.json = true;
    } else if (arg === '--help' || arg === '-h') {
      parsed.help = true;
    } else if (arg === '--file' || arg === '--url' || arg === '--port') {
      const value = argv[i + 1];

      if (value === undefined || value.startsWith('--')) {
        throw new Error(`${arg} needs a value`);
      }

      i += 1;

      if (arg === '--file') {
        parsed.file = value;
      } else if (arg === '--url') {
        parsed.url = value;
      } else {
        const [name, number] = value.includes('=')
          ? value.split('=', 2)
          : ['api', value];

        if (!portNames.some((known) => known === name)) {
          throw new Error(
            `--port ${value}: unknown port name ${String(name)}; use api or cdp`,
          );
        }

        ports.set(String(name), toPort(String(number), `--port ${value}`));
      }
    } else if (!arg.startsWith('-') && parsed.command === undefined) {
      parsed.command = arg;
    } else {
      throw new Error(`unknown argument ${arg}`);
    }
  }

  return parsed;
}

/**
 * @param {string} text
 * @param {string} source
 */
function toPort(text, source) {
  const port = Number(text);

  if (!/^\d+$/.test(text) || port < 1024 || port > 65535) {
    throw new Error(`${source}: ${text} is not a port from 1024 to 65535`);
  }

  return port;
}

/**
 * The ports of one slot.
 * @param {number} slot
 * @returns {Record<'api' | 'cdp', number>}
 */
export function slotPorts(slot) {
  return {
    api: basePorts.api + slot * slotStep,
    cdp: basePorts.cdp + slot * slotStep,
  };
}

/**
 * The checkout's identity: the flow kind and a hash of its canonical root.
 * @param {string} root
 */
export function identity(root) {
  const canonical = realpathSync
    .native(root)
    .replace(/^[A-Z]:/, (drive) => drive.toLowerCase());
  const hash = createHash('sha256').update(canonical).digest('hex').slice(0, 8);
  const worktree = lstatSync(join(root, '.git')).isFile();
  const flow = `${worktree ? 'wt' : 'main'}-${hash}`;

  return {
    flow,
    hash,
    worktree,
    session: `${skillName}-${flow}`,
    firstSlot: worktree
      ? 1 + (Number.parseInt(hash.slice(0, 6), 16) % worktreeSlots)
      : 0,
  };
}

/**
 * Picks every port: the ones set by hand as given, the rest per slot with fallback to the next slot (at most
 * ten), then from the OS. Pure apart from the probes it is given, so a test can drive it.
 * @param {{
 *   firstSlot: number, worktree: boolean, set: Map<string, { port: number, source: string }>,
 *   isFree: (port: number) => Promise<boolean>, osPorts: (count: number) => Promise<number[]>,
 *   holder: (port: number) => string
 * }} options
 * @returns {Promise<{ slot: number | 'os' | 'set', ports: PortEntry[] } | { error: string }>}
 */
export async function pickPorts({
  firstSlot,
  worktree,
  set,
  isFree,
  osPorts,
  holder,
}) {
  const documented = Object.values(slotPorts(0));

  for (const [name, { port, source }] of set) {
    if (worktree && documented.includes(port)) {
      return {
        error: `port ${name} ${String(port)} from ${source} is a documented (slot 0) port, refused from a worktree; pick another`,
      };
    }

    if (!(await isFree(port))) {
      return {
        error: `port ${name} ${String(port)} from ${source} is busy: ${holder(port)}; pick another port`,
      };
    }
  }

  const unset = portNames.filter((name) => !set.has(name));
  /** @type {(name: string) => PortEntry} */
  const fromHand = (name) => {
    const entry = set.get(name);

    return {
      name,
      port: entry?.port ?? 0,
      kind: 'derived',
      reason: entry?.source ?? '',
    };
  };

  if (unset.length === 0) {
    return { slot: 'set', ports: portNames.map(fromHand) };
  }

  /** @type {string[]} */
  const tried = [];
  /** @type {string | undefined} */
  let fellBack;

  for (let attempt = 0; attempt < maxSlots; attempt += 1) {
    const slot = worktree
      ? 1 + ((firstSlot - 1 + attempt) % worktreeSlots)
      : (firstSlot + attempt) % (worktreeSlots + 1);

    if (worktree && slot === 0) {
      continue;
    }

    const ports = slotPorts(slot);
    /** @type {string[]} */
    const busy = [];

    for (const name of unset) {
      const port = ports[name];

      if (!(await isFree(port))) {
        busy.push(`${name} ${String(port)}: ${holder(port)}`);
      }
    }

    if (busy.length === 0) {
      return {
        slot,
        ports: portNames.map((name) =>
          set.has(name)
            ? fromHand(name)
            : {
                name,
                port: ports[name],
                kind: 'derived',
                ...(fellBack === undefined ? {} : { reason: fellBack }),
              },
        ),
      };
    }

    fellBack ??= `fell back from ${String(ports[unset[0] ?? 'api'])}: ${busy[0] ?? ''}`;
    tried.push(...busy);
  }

  try {
    const picked = (await osPorts(unset.length)).filter(
      (port) => !documented.includes(port),
    );

    if (picked.length === unset.length) {
      return {
        slot: 'os',
        ports: portNames.map((name) =>
          set.has(name)
            ? fromHand(name)
            : {
                name,
                port: picked[unset.indexOf(name)] ?? 0,
                kind: 'derived',
                reason: 'os-assigned',
              },
        ),
      };
    }
  } catch {
    // reported below with every port tried
  }

  return {
    error: `no free ports after ${String(maxSlots)} slots and the OS: ${tried.join('; ')}`,
  };
}

/**
 * Whether nothing listens on the port, on loopback or a wildcard address, IPv4 or IPv6 (Vitest listens on
 * localhost, Chromium's debug port on 127.0.0.1).
 * @param {number} port
 * @returns {Promise<boolean>}
 */
function isFree(port) {
  /** @type {(host: string) => Promise<boolean>} */
  const tryHost = (host) =>
    new Promise((done) => {
      const server = createServer();
      server.once('error', (/** @type {NodeJS.ErrnoException} */ error) => {
        done(error.code === 'EADDRNOTAVAIL' || error.code === 'EAFNOSUPPORT');
      });
      server.listen({ port, host, exclusive: true }, () => {
        server.close(() => {
          done(true);
        });
      });
    });

  // Windows lets a second socket bind the same port on any other address, so each address a holder may use is
  // tried (measured: a listener on :: left 127.0.0.1, ::1 and 0.0.0.0 bindable).
  // shortcut: a holder bound to a LAN address is not seen; query the listeners if that ever matters.
  return ['127.0.0.1', '::1', '0.0.0.0', '::'].reduce(
    (previous, host) => previous.then((free) => free && tryHost(host)),
    Promise.resolve(true),
  );
}

/**
 * Free ports from the OS, all held at once so none is handed out twice.
 * @param {number} count
 * @returns {Promise<number[]>}
 */
function osPorts(count) {
  const servers = Array.from({ length: count }, () => createServer());

  return Promise.all(
    servers.map(
      (server) =>
        /** @type {Promise<number>} */ (
          new Promise((done, fail) => {
            server.once('error', fail);
            server.listen({ port: 0, host: '127.0.0.1' }, () => {
              const address = server.address();
              done(
                typeof address === 'object' && address !== null
                  ? address.port
                  : 0,
              );
            });
          })
        ),
    ),
  ).finally(() => {
    servers.forEach((server) => server.close());
  });
}

/**
 * PIDs listening on each port (no remote end). PID 0 means the system did not say who owns it. Null when the
 * query could not run.
 * @param {number[]} ports
 * @returns {Map<number, number[]> | null}
 */
function listeners(ports) {
  /** @type {Map<number, number[]>} */
  const found = new Map(ports.map((port) => [port, []]));

  if (process.platform === 'win32') {
    const shells = [
      join(
        process.env['ProgramFiles'] ?? 'C:\\Program Files',
        'PowerShell',
        '7',
        'pwsh.exe',
      ),
      join(
        process.env['SystemRoot'] ?? 'C:\\Windows',
        'System32',
        'WindowsPowerShell',
        'v1.0',
        'powershell.exe',
      ),
    ];
    const shell = shells.find((path) => existsSync(path));

    if (shell === undefined) {
      return null;
    }

    // Only integers enter this command. RemotePort 0 marks a listener; State is unreliable on this Windows build.
    const result = spawnSync(
      shell,
      [
        '-NoProfile',
        '-NonInteractive',
        '-Command',
        `@(Get-NetTCPConnection -LocalPort ${ports.map((port) => String(Math.trunc(port))).join(',')} -ErrorAction SilentlyContinue | Where-Object RemotePort -eq 0 | Select-Object LocalPort,OwningProcess) | ConvertTo-Json -Compress`,
      ],
      { encoding: 'utf8', timeout: 60_000 },
    );

    if (result.status !== 0) {
      return null;
    }

    const text = result.stdout.trim();
    const parsed = text === '' ? { value: [] } : parseJson(text);

    if ('error' in parsed) {
      return null;
    }

    /** @type {unknown[]} */
    const rows = [parsed.value].flat();

    rows.forEach((row) => {
      if (
        row !== null &&
        typeof row === 'object' &&
        'LocalPort' in row &&
        'OwningProcess' in row
      ) {
        const pids = found.get(Number(row.LocalPort));

        if (pids !== undefined && !pids.includes(Number(row.OwningProcess))) {
          pids.push(Number(row.OwningProcess));
        }
      }
    });

    return found;
  }

  for (const port of ports) {
    const result = spawnSync(
      'lsof',
      ['-nP', `-iTCP:${String(port)}`, '-sTCP:LISTEN', '-t'],
      {
        encoding: 'utf8',
      },
    );

    if (result.error) {
      return null;
    }

    found.set(
      port,
      result.stdout
        .split('\n')
        .filter((line) => /^\d+$/.test(line.trim()))
        .map(Number),
    );
  }

  return found;
}

/**
 * Who holds a port, for a refusal message. Names a PID only, never a command line.
 * @param {number} port
 */
function holder(port) {
  const pids = listeners([port])?.get(port);

  if (pids === undefined) {
    return 'holder unknown (the port query failed)';
  }

  if (pids.length === 0) {
    return 'held by a process the system did not list';
  }

  return pids
    .map((pid) =>
      pid === 0
        ? 'owner unknown (the system gives PID 0)'
        : `held by PID ${String(pid)}`,
    )
    .join(', ');
}

/**
 * The test file as Vitest's filter (package-relative, forward slashes), or an error.
 * @param {string} root
 * @param {string | undefined} file
 * @returns {{ file: string } | { error: string }}
 */
export function resolveTestFile(root, file) {
  if (file === undefined) {
    return {
      error:
        'up needs --file <test file>: one test file of packages/calculus/src, such as src/skip.test.ts',
    };
  }

  const pkg = join(root, packageDir);
  const candidates = isAbsolute(file)
    ? [file]
    : [resolve(root, file), resolve(pkg, file)];
  const found = candidates.find(
    (path) => lstatSync(path, { throwIfNoEntry: false })?.isFile() === true,
  );

  if (found === undefined) {
    return {
      error: `--file ${file}: no such file under the checkout or ${packageDir}`,
    };
  }

  const fromPackage = relative(pkg, found);

  if (
    fromPackage.startsWith(`..${sep}`) ||
    fromPackage === '..' ||
    isAbsolute(fromPackage) ||
    !fromPackage.startsWith(`src${sep}`) ||
    !fromPackage.endsWith('.test.ts')
  ) {
    return {
      error: `--file ${file}: only a .test.ts file under ${packageDir}/src runs here (one file of the browser project; the full test-browser target runs in CI)`,
    };
  }

  return { file: fromPackage.split(sep).join('/') };
}

/**
 * Parses JSON text; a half-written or broken input gives a message instead of a throw.
 * @param {string} text
 * @returns {{ value: unknown } | { error: string }}
 */
function parseJson(text) {
  try {
    /** @type {unknown} */
    const value = JSON.parse(text);

    return { value };
  } catch (error) {
    return {
      error: `not valid JSON (${error instanceof Error ? error.message : String(error)})`,
    };
  }
}

/**
 * @param {string} root
 */
function paths(root) {
  const base = join(root, 'tmp', skillName);

  return { base, stateDir: join(base, 'state') };
}

/**
 * @param {string} root
 * @param {string} flow
 */
function statePath(root, flow) {
  return join(paths(root).stateDir, `${flow}.json`);
}

/**
 * Whether a parsed state file has the fields of a State.
 * shortcut: the entries of ports, tree and command are not checked; check them if a hand-edited state ever matters.
 * @param {unknown} value
 * @returns {value is State}
 */
function isState(value) {
  const record = asRecord(value);

  return (
    record !== null &&
    record['version'] === 1 &&
    typeof record['pid'] === 'number' &&
    [
      'flow',
      'session',
      'startedAt',
      'url',
      'cdpUrl',
      'file',
      'evidenceDir',
      'logFile',
      'resultsFile',
    ].every((key) => typeof record[key] === 'string') &&
    ['command', 'ports', 'tree'].every((key) => Array.isArray(record[key]))
  );
}

/**
 * The recorded state, null when there is none, or why the file cannot be used.
 * @param {string} file
 * @returns {State | null | { error: string }}
 */
function readState(file) {
  if (!existsSync(file)) {
    return null;
  }

  const parsed = parseJson(readFileSync(file, 'utf8'));

  if ('error' in parsed) {
    return {
      error: `the state file ${file} is ${parsed.error}; if no instance runs, remove it`,
    };
  }

  return isState(parsed.value)
    ? parsed.value
    : {
        error: `the state file ${file} is not a state this script wrote; if no instance runs, remove it`,
      };
}

/**
 * @param {string} file
 * @param {State} state
 */
function writeState(file, state) {
  writeFileSync(file, `${JSON.stringify(state, null, 2)}\n`);
}

/**
 * @param {number} ms
 */
function sleep(ms) {
  return new Promise((done) => setTimeout(done, ms));
}

/**
 * Whether the recorded root process still runs as recorded: 'match', 'gone' (also when none was recorded), or
 * 'mismatch' with the reason.
 * @param {ProcRecord | undefined} root
 * @returns {{ status: 'match' | 'gone' } | { status: 'mismatch', reason: string }}
 */
function rootStatus(root) {
  if (root === undefined) {
    return { status: 'gone' };
  }

  const live = snapshot({ ...root, commandLine: root.commandLine });

  if (live.length > 0) {
    return { status: 'match' };
  }

  const any = snapshot(root.pid, {
    notBefore: 0,
    notAfter: Number.MAX_SAFE_INTEGER,
  });
  const row = any[0];

  if (row === undefined) {
    return { status: 'gone' };
  }

  const reasons = [
    row.start === root.start ? '' : 'start time does not match',
    row.commandLine === root.commandLine ? '' : 'command line does not match',
  ].filter(Boolean);

  return {
    status: 'mismatch',
    reason: `PID ${String(root.pid)} is running but its ${reasons.join(' and ')} the recorded process: not this run's, left alone`,
  };
}

/**
 * Runs playwright-cli with fixed arguments (session names hold only [a-z0-9-]).
 * @param {string[]} args
 */
function playwrightCli(args) {
  return spawnSync(['playwright-cli', ...args].join(' '), {
    encoding: 'utf8',
    shell: true,
    timeout: 60_000,
  });
}

/**
 * The open playwright-cli sessions of this run: `<session>` and `<session>-<suffix>`.
 * @param {string} session
 * @returns {string[] | null}
 */
function runSessions(session) {
  const result = playwrightCli(['list', '--json']);

  if (result.status !== 0) {
    return null;
  }

  const parsed = parseJson(result.stdout);
  const browsers =
    'error' in parsed ? null : (asRecord(parsed.value)?.['browsers'] ?? []);

  if (!Array.isArray(browsers)) {
    return null;
  }

  return browsers
    .map((browser) => {
      const name = asRecord(browser)?.['name'];

      return typeof name === 'string' ? name : '';
    })
    .filter((name) => name === session || name.startsWith(`${session}-`));
}

/**
 * @param {Check[]} checks
 * @param {boolean} json
 * @param {Record<string, unknown>} extra
 */
function printChecks(checks, json, extra = {}) {
  if (json) {
    console.log(JSON.stringify({ ...extra, checks }));

    return;
  }

  const marks = {
    pass: '[OK]',
    fail: '[ERROR]',
    warn: '[WARN]',
    skip: '[SKIP]',
  };

  checks.forEach((check) => {
    console.log(`${marks[check.status]} ${check.name}: ${check.detail}`);
  });
}

/**
 * @param {boolean} json
 * @param {string} reason
 * @param {number} code
 */
function refuse(json, reason, code = 2) {
  console.log(json ? JSON.stringify({ error: reason }) : `[ERROR] ${reason}`);

  return code;
}

/**
 * What the last finished run of the log says, from the JSON report and the log.
 * @param {State} state
 * @returns {Check}
 */
function runCheck(state) {
  const log = existsSync(state.logFile)
    ? readFileSync(state.logFile, 'utf8')
    : '';

  if (!/(Waiting|Watching) for file changes/.test(log)) {
    return {
      name: 'run',
      status: 'fail',
      detail: 'no finished run in the log yet; wait, then rerun doctor',
    };
  }

  if (!existsSync(state.resultsFile)) {
    return {
      name: 'run',
      status: 'fail',
      detail: `no JSON report at ${state.resultsFile}; read the log ${state.logFile}`,
    };
  }

  const parsed = parseJson(readFileSync(state.resultsFile, 'utf8'));
  const report = 'error' in parsed ? null : asRecord(parsed.value);

  if (report === null) {
    return {
      name: 'run',
      status: 'fail',
      detail: `the JSON report ${state.resultsFile} is ${'error' in parsed ? parsed.error : 'not a JSON object'}; Vitest may still be writing it: wait, then rerun doctor`,
    };
  }

  /** @type {(key: string) => number} */
  const count = (key) => {
    const value = report[key];

    return typeof value === 'number' ? value : 0;
  };
  const results = report['testResults'];
  const files = (Array.isArray(results) ? results : []).map((result) => {
    const name = asRecord(result)?.['name'];

    return (typeof name === 'string' ? name : '').replaceAll('\\', '/');
  });
  const browser = /\|browser \((\w+)\)\|/.exec(log)?.[1] ?? 'unknown';
  const counts = `${String(count('numPassedTests'))} passed, ${String(count('numFailedTests'))} failed, ${String(count('numPendingTests') + count('numTodoTests'))} skipped`;

  if (
    files.length !== 1 ||
    !(files[0] ?? '').endsWith(`/${packageDir}/${state.file}`)
  ) {
    return {
      name: 'run',
      status: 'fail',
      detail: `the report holds ${String(files.length)} files, not exactly ${state.file}; run down, then up with one --file`,
    };
  }

  const newest = newestSource(findRoot(skillDir));
  const reportTime = statSync(state.resultsFile).mtimeMs;

  if (newest !== null && newest.time > reportTime) {
    return {
      name: 'run',
      status: 'fail',
      detail: `${newest.path} changed after the last run; wait for watch mode to rerun, then rerun doctor`,
    };
  }

  return {
    name: 'run',
    status: browser === 'chromium' ? 'pass' : 'fail',
    detail: `${state.file} in ${browser}: ${counts}`,
  };
}

/**
 * The tracked or untracked (not ignored) file under packages/calculus changed last.
 * @param {string} root
 * @returns {{ path: string, time: number } | null}
 */
function newestSource(root) {
  const result = spawnSync(
    'git',
    ['ls-files', '-co', '--exclude-standard', '--', packageDir],
    {
      cwd: root,
      encoding: 'utf8',
    },
  );

  if (result.status !== 0) {
    return null;
  }

  /** @type {{ path: string, time: number } | null} */
  let newest = null;

  result.stdout
    .split('\n')
    .filter(Boolean)
    .forEach((path) => {
      const time =
        statSync(join(root, path), { throwIfNoEntry: false })?.mtimeMs ?? 0;

      if (newest === null || time > newest.time) {
        newest = { path, time };
      }
    });

  return newest;
}

/**
 * The page check: Chromium's debug endpoint lists the Vitest runner page served from the recorded api port.
 * @param {string} cdpUrl
 * @param {string} url
 * @returns {Promise<Check>}
 */
async function pageCheck(cdpUrl, url) {
  try {
    const response = await fetch(`${cdpUrl}/json/list`, {
      signal: AbortSignal.timeout(5_000),
    });
    const parsed = parseJson(await response.text());

    if ('error' in parsed || !Array.isArray(parsed.value)) {
      return {
        name: 'page',
        status: 'fail',
        detail: `${cdpUrl}/json/list did not give a list of pages (${'error' in parsed ? parsed.error : 'not a JSON array'}); run down and up`,
      };
    }

    /** @type {unknown[]} */
    const pages = parsed.value;
    const runner = pages
      .map((page) => asRecord(page))
      .find(
        (page) =>
          page?.['type'] === 'page' &&
          page['title'] === 'Vitest Browser Runner' &&
          typeof page['url'] === 'string' &&
          page['url'].startsWith(url),
      );
    const runnerUrl = runner?.['url'];

    return runner === undefined
      ? {
          name: 'page',
          status: 'fail',
          detail: `no Vitest Browser Runner page from ${url} at ${cdpUrl}; read the log, then run down and up`,
        }
      : {
          name: 'page',
          status: 'pass',
          detail: `Vitest Browser Runner open at ${typeof runnerUrl === 'string' ? runnerUrl : url}`,
        };
  } catch (error) {
    return {
      name: 'page',
      status: 'fail',
      detail: `${cdpUrl} did not answer (${error instanceof Error ? error.message : String(error)}); run down and up`,
    };
  }
}

/**
 * The ports line: every derived port listens and the recorded tree owns it.
 * @param {State} state
 * @returns {Check}
 */
function portsCheck(state) {
  const found = listeners(state.ports.map((entry) => entry.port));
  const all = state.ports
    .map((entry) => `${entry.name} ${String(entry.port)} (${entry.kind})`)
    .join(', ');

  if (found === null) {
    return {
      name: 'ports',
      status: 'fail',
      detail: `the port query failed; ${all}`,
    };
  }

  const owned = new Set(state.tree.map((record) => record.pid));
  const problems = state.ports.flatMap((entry) => {
    const pids = found.get(entry.port) ?? [];

    if (pids.length === 0) {
      return [`${entry.name} ${String(entry.port)} not listening`];
    }

    if (pids.some((pid) => owned.has(pid))) {
      return [];
    }

    return [
      pids.includes(0)
        ? `${entry.name} ${String(entry.port)} owner unknown (the system gives PID 0)`
        : `${entry.name} ${String(entry.port)} held by PID ${pids.join(', ')}, not the recorded tree`,
    ];
  });

  return problems.length === 0
    ? { name: 'ports', status: 'pass', detail: all }
    : { name: 'ports', status: 'fail', detail: problems.join('; ') };
}

/**
 * @param {ReturnType<typeof parseArgs>} args
 * @param {string} root
 */
export async function up(args, root) {
  const id = identity(root);
  const stateFile = statePath(root, id.flow);
  const existing = readState(stateFile);

  if (existing !== null && 'error' in existing) {
    return refuse(args.json, existing.error);
  }

  if (existing !== null) {
    const root0 = existing.tree[0];

    if (rootStatus(root0).status === 'match') {
      return refuse(
        args.json,
        `an instance of flow ${id.flow} already runs (PID ${String(existing.pid)}, ${existing.file}); run down first, or work in another worktree`,
      );
    }

    if (root0 !== undefined) {
      const result = await stopRecorded(existing, root0);
      // --json keeps stdout to one JSON object.
      result.lines.forEach((line) => {
        (args.json ? console.error : console.log)(line);
      });

      if (result.refused.some((record) => record.reason === 'survived')) {
        return refuse(
          args.json,
          `a process of the last run of flow ${id.flow} survived the stop; run down`,
        );
      }
    }

    rmSync(stateFile, { force: true });
  }

  const test = resolveTestFile(root, args.file);

  if ('error' in test) {
    return refuse(args.json, test.error);
  }

  /** @type {Map<string, { port: number, source: string }>} */
  const set = new Map();

  for (const name of portNames) {
    const variable = `${envPrefix}_${name.toUpperCase()}_PORT`;
    const fromFlag = args.ports.get(name);
    const fromEnv = process.env[variable];

    if (fromFlag !== undefined) {
      set.set(name, {
        port: fromFlag,
        source: `--port ${name}=${String(fromFlag)}`,
      });
    } else if (fromEnv !== undefined && fromEnv !== '') {
      set.set(name, { port: toPort(fromEnv, variable), source: variable });
    }
  }

  const vitest = join(root, 'node_modules', 'vitest', 'vitest.mjs');

  if (!existsSync(vitest)) {
    return refuse(
      args.json,
      `${vitest} is missing; run npm ci at the checkout root`,
    );
  }

  const { stateDir, base } = paths(root);
  mkdirSync(stateDir, { recursive: true });

  for (let bindTry = 0; bindTry < 3; bindTry += 1) {
    const picked = await pickPorts({
      firstSlot: id.firstSlot,
      worktree: id.worktree,
      set,
      isFree,
      osPorts,
      holder,
    });

    if ('error' in picked) {
      return refuse(args.json, picked.error);
    }

    const api = picked.ports.find((entry) => entry.name === 'api')?.port ?? 0;
    const cdp = picked.ports.find((entry) => entry.name === 'cdp')?.port ?? 0;
    const runId = `${id.flow}-${new Date().toISOString().replace(/[:.]/g, '-')}`;
    const evidenceDir = join(base, runId);
    mkdirSync(evidenceDir, { recursive: true });
    const logFile = join(evidenceDir, 'vitest.log');
    const resultsFile = join(evidenceDir, 'results.json');
    const serverArgs = [
      vitest,
      '--watch',
      '--config',
      browserConfig,
      `--api.port=${String(api)}`,
      '--api.strictPort',
      `--inspect=${String(cdp)}`,
      '--no-file-parallelism',
      '--reporter=default',
      '--reporter=json',
      `--outputFile.json=${resultsFile}`,
      test.file,
    ];
    const log = openSync(logFile, 'a');
    const startedAt = new Date();
    const notBefore = Date.now();
    const launcher = spawn(
      process.execPath,
      [fileURLToPath(import.meta.url), '__serve', ...serverArgs],
      {
        cwd: join(root, packageDir),
        detached: true,
        env: { ...process.env },
        stdio: ['ignore', log, log],
      },
    );
    const notAfter = Date.now();
    launcher.unref();
    closeSync(log);

    const pid = launcher.pid ?? 0;
    let tree = snapshot(pid, { notBefore, notAfter });
    const url = `http://localhost:${String(api)}/`;
    const cdpUrl = `http://127.0.0.1:${String(cdp)}`;
    /** @type {State} */
    const state = {
      version: 1,
      flow: id.flow,
      session: id.session,
      pid,
      startedAt: startedAt.toISOString(),
      command: [
        process.execPath,
        fileURLToPath(import.meta.url),
        '__serve',
        ...serverArgs,
      ],
      slot: picked.slot,
      ports: picked.ports,
      url,
      cdpUrl,
      file: test.file,
      evidenceDir,
      logFile,
      resultsFile,
      tree,
    };
    writeState(stateFile, state);

    const deadline = Date.now() + readyTimeoutMs;
    /** @type {string} */
    let failure = '';

    while (Date.now() < deadline) {
      await sleep(500);
      tree = merge(tree, tree[0] === undefined ? [] : snapshot(tree[0]));
      state.tree = tree;
      writeState(stateFile, state);
      const text = existsSync(logFile) ? readFileSync(logFile, 'utf8') : '';
      const exited = rootStatus(tree[0]).status !== 'match';

      if (
        /(Waiting|Watching) for file changes/.test(text) &&
        existsSync(resultsFile)
      ) {
        break;
      }

      if (exited) {
        failure = /already in use|EADDRINUSE/i.test(text) ? 'bind' : 'exit';
        break;
      }
    }

    const readyMs = Date.now() - notBefore;

    if (failure === '' && Date.now() >= deadline) {
      failure = 'timeout';
    }

    if (failure !== '') {
      await stopTree(tree, pid, state);
      rmSync(stateFile, { force: true });

      if (failure === 'bind' && bindTry < 2) {
        continue;
      }

      return refuse(
        args.json,
        failure === 'timeout'
          ? `Vitest did not finish its first run within ${String(readyTimeoutMs / 1000)} s; read ${logFile}`
          : `Vitest exited before its first run finished; read ${logFile}`,
      );
    }

    const ports = portsCheck(state);

    if (ports.status !== 'pass') {
      await stopTree(tree, pid, state);
      rmSync(stateFile, { force: true });

      return refuse(args.json, `${ports.detail}; read ${logFile}`);
    }

    const result = { ...publicInfo(state, stateFile), readyMs };

    if (args.json) {
      console.log(JSON.stringify(result));
    } else {
      console.log(
        `[OK] up: ${test.file} ran; Vitest watching at ${url} (ready in ${String(readyMs)} ms)`,
      );
      console.log(`[OK] cdp: ${cdpUrl}`);
      console.log(`[OK] session: ${id.session}`);
      console.log(`[OK] evidence: ${evidenceDir}`);
    }

    return 0;
  }

  return refuse(
    args.json,
    'the ports were taken by another process three times; run up again',
  );
}

/**
 * Closes Chromium through its debug port, but only when the recorded tree owns that port. Stopping Chromium's
 * processes one by one does not work: it starts a new child process for each one stopped (measured: the browser
 * and Vitest survived ten rounds). Returns a line for the output.
 * @param {ProcRecord[]} tree
 * @param {PortEntry[]} ports
 * @param {string} cdpUrl
 * @returns {Promise<string>}
 */
async function closeBrowser(tree, ports, cdpUrl) {
  const cdp = ports.find((entry) => entry.name === 'cdp')?.port;
  const root0 = tree[0];

  if (cdp === undefined || root0 === undefined) {
    return '[SKIP] browser: no debug port or process recorded';
  }

  const live = new Set(
    merge(tree, snapshot(root0)).map((record) => record.pid),
  );
  const owners = listeners([cdp])?.get(cdp) ?? [];

  if (!owners.some((pid) => live.has(pid))) {
    return `[SKIP] browser: port ${String(cdp)} is not held by the recorded tree`;
  }

  try {
    const response = await fetch(`${cdpUrl}/json/version`, {
      signal: AbortSignal.timeout(5_000),
    });
    const parsed = parseJson(await response.text());
    const socketUrl =
      'error' in parsed
        ? undefined
        : asRecord(parsed.value)?.['webSocketDebuggerUrl'];

    if (typeof socketUrl !== 'string') {
      return `[WARN] browser: ${cdpUrl}/json/version gave no webSocketDebuggerUrl${'error' in parsed ? ` (${parsed.error})` : ''}; stopping by PID`;
    }

    const socket = new WebSocket(socketUrl);

    await new Promise((done) => {
      const timer = setTimeout(done, 5_000);
      socket.addEventListener('open', () => {
        socket.send(JSON.stringify({ id: 1, method: 'Browser.close' }));
      });
      socket.addEventListener('close', () => {
        clearTimeout(timer);
        done(undefined);
      });
      socket.addEventListener('error', () => {
        clearTimeout(timer);
        done(undefined);
      });
    });

    for (let wait = 0; wait < 20; wait += 1) {
      if ((listeners([cdp])?.get(cdp) ?? []).length === 0) {
        return `[OK] browser: closed through ${cdpUrl}`;
      }

      await sleep(250);
    }

    return `[WARN] browser: port ${String(cdp)} still listens after Browser.close; stopping by PID`;
  } catch (error) {
    return `[WARN] browser: ${error instanceof Error ? error.message : String(error)}; stopping by PID`;
  }
}

/**
 * Closes the browser, then stops every recorded process that still matches its record, with the live children of
 * the root when it still runs. A process whose PID now belongs to another process is refused and left alone, so
 * this is also safe when the launcher has died. One line per process.
 * @param {State} state
 * @param {ProcRecord} root0
 */
async function stopRecorded(state, root0) {
  const lines = [await closeBrowser(state.tree, state.ports, state.cdpUrl)];
  const result = stop(merge(state.tree, snapshot(root0)));
  result.stopped.forEach((record) =>
    lines.push(`[OK] stopped ${describe(record)}`),
  );
  result.refused.forEach((record) => {
    lines.push(
      `[${record.reason === 'survived' ? 'ERROR' : 'WARN'}] ${record.reason}: ${describe(record)}`,
    );
  });

  return { lines, refused: result.refused };
}

/**
 * Stops a launch that never became ready.
 * @param {ProcRecord[]} tree
 * @param {number} pid
 * @param {State} state
 */
async function stopTree(tree, pid, state) {
  if (tree.length > 0) {
    await closeBrowser(tree, state.ports, state.cdpUrl);
    stop(tree);

    return;
  }

  try {
    if (process.platform === 'win32') {
      process.kill(pid);
    } else {
      process.kill(-pid, 'SIGKILL');
    }
  } catch {
    // already gone
  }
}

/**
 * @param {State} state
 * @param {string} stateFile
 */
function publicInfo(state, stateFile) {
  return {
    url: state.url,
    cdpUrl: state.cdpUrl,
    port: state.ports[0]?.port ?? null,
    ports: state.ports,
    pid: state.pid,
    tree: state.tree,
    flow: state.flow,
    session: state.session,
    file: state.file,
    evidenceDir: state.evidenceDir,
    logFile: state.logFile,
    resultsFile: state.resultsFile,
    statePath: stateFile,
    startedAt: state.startedAt,
  };
}

/**
 * @param {ReturnType<typeof parseArgs>} args
 * @param {string} root
 */
export async function doctor(args, root) {
  /** @type {Check[]} */
  const checks = [];
  const fresh = mapFresh(skillDir);
  const mapLine = /** @type {Check} */ ({
    name: 'map-fresh',
    status: fresh.status,
    detail: fresh.detail,
  });

  if (args.url !== undefined) {
    checks.push({
      name: 'process',
      status: 'skip',
      detail: '--url given; ownership not checked',
    });
    checks.push({
      name: 'ports',
      status: 'skip',
      detail: '--url given; ownership not checked',
    });

    try {
      const response = await fetch(args.url, {
        signal: AbortSignal.timeout(5_000),
      });
      checks.push({
        name: 'page',
        status: response.ok ? 'pass' : 'fail',
        detail: `${args.url} answered ${String(response.status)}`,
      });
    } catch (error) {
      checks.push({
        name: 'page',
        status: 'fail',
        detail: `${args.url} did not answer (${error instanceof Error ? error.message : String(error)})`,
      });
    }

    checks.push(mapLine);
    printChecks(checks, args.json);

    return checks.some((check) => check.status === 'fail') ? 1 : 0;
  }

  const id = identity(root);
  const stateFile = statePath(root, id.flow);
  const state = readState(stateFile);

  if (state === null) {
    return refuse(
      args.json,
      `no state file at ${stateFile}: nothing runs for flow ${id.flow}; run up --file <test file>`,
    );
  }

  if ('error' in state) {
    return refuse(args.json, state.error);
  }

  const root0 = state.tree[0];
  const status = rootStatus(root0);

  if (status.status !== 'match' || root0 === undefined) {
    checks.push({
      name: 'process',
      status: 'fail',
      detail:
        status.status === 'mismatch'
          ? status.reason
          : `PID ${String(state.pid)} is gone; run down, then up`,
    });
  } else {
    state.tree = merge(state.tree, snapshot(root0));
    writeState(stateFile, state);
    checks.push({
      name: 'process',
      status: 'pass',
      detail: `PID ${String(state.pid)} alive, ${String(state.tree.length)} processes recorded`,
    });
  }

  checks.push(portsCheck(state));
  checks.push(await pageCheck(state.cdpUrl, state.url));
  const log = existsSync(state.logFile)
    ? readFileSync(state.logFile, 'utf8')
    : '';
  const unhandled = /Unhandled (Errors?|Rejection)|^Error: /m.exec(log);
  checks.push(
    unhandled === null
      ? {
          name: 'errors',
          status: 'pass',
          detail: 'no startup or unhandled errors in the log',
        }
      : {
          name: 'errors',
          status: 'fail',
          detail: `the log reports "${unhandled[0].trim()}"; read ${state.logFile}`,
        },
  );
  checks.push(runCheck(state));
  checks.push(mapLine);
  printChecks(checks, args.json, { flow: state.flow, session: state.session });

  return checks.some((check) => check.status === 'fail') ? 1 : 0;
}

/**
 * @param {ReturnType<typeof parseArgs>} args
 * @param {string} root
 */
function info(args, root) {
  const id = identity(root);
  const stateFile = statePath(root, id.flow);
  const state = readState(stateFile);

  if (state === null) {
    return refuse(
      args.json,
      `no state file at ${stateFile}: nothing runs for flow ${id.flow}; run up --file <test file>`,
    );
  }

  if ('error' in state) {
    return refuse(args.json, state.error);
  }

  const result = publicInfo(state, stateFile);

  if (args.json) {
    console.log(JSON.stringify(result));
  } else {
    Object.entries(result)
      .filter(([key]) => key !== 'tree')
      .forEach(([key, value]) => {
        console.log(
          `${key}: ${typeof value === 'string' ? value : JSON.stringify(value)}`,
        );
      });
    state.tree.forEach((record) => {
      console.log(`tree: ${describe(record)}`);
    });
  }

  return 0;
}

/**
 * @param {ReturnType<typeof parseArgs>} args
 * @param {string} root
 */
export async function down(args, root) {
  const id = identity(root);
  const stateFile = statePath(root, id.flow);
  const state = readState(stateFile);

  if (state === null) {
    return refuse(
      args.json,
      `no state file at ${stateFile}: nothing to stop for flow ${id.flow}`,
    );
  }

  if ('error' in state) {
    return refuse(args.json, state.error);
  }

  const root0 = state.tree[0];
  const status = rootStatus(root0);

  if (status.status === 'mismatch') {
    return refuse(args.json, status.reason);
  }

  /** @type {string[]} */
  const lines = [];
  const sessions = runSessions(state.session) ?? [];

  sessions.forEach((session) => {
    const result = playwrightCli([`-s=${session}`, 'close']);
    lines.push(
      `${result.status === 0 ? '[OK]' : '[WARN]'} session: ${session} closed`,
    );
  });

  let code = 0;

  if (status.status === 'gone') {
    lines.push(`[OK] PID ${String(state.pid)} was no longer running`);
  }

  if (root0 !== undefined) {
    const result = await stopRecorded(state, root0);
    lines.push(...result.lines);

    if (
      result.refused.some(
        (record) =>
          record.reason === 'survived' ||
          (record.reason === 'reused' && record.pid === root0.pid),
      )
    ) {
      code = 2;
    }
  }

  rmSync(stateFile, { force: true });
  rmSync(join(paths(root).stateDir, `${state.session}.storage.json`), {
    force: true,
  });
  lines.push(`[OK] state removed; evidence kept in ${state.evidenceDir}`);

  if (args.json) {
    console.log(
      JSON.stringify({
        stopped: code === 0,
        ...(code === 0
          ? {}
          : { error: 'a process survived the stop; see lines' }),
        lines,
      }),
    );
  } else {
    lines.forEach((line) => {
      console.log(line);
    });
  }

  return code;
}

async function main() {
  // Imported by the test rather than run: do nothing.
  if (
    process.argv[1] === undefined ||
    realpathSync.native(process.argv[1]) !==
      realpathSync.native(fileURLToPath(import.meta.url))
  ) {
    return;
  }

  const args = parseArgs(process.argv.slice(2));

  if (args.help || args.command === undefined) {
    console.log(usage);
    process.exitCode = args.help ? 0 : 2;

    return;
  }

  const root = findRoot(skillDir);
  /** @type {Record<string, () => number | Promise<number>>} */
  const commands = {
    up: () => up(args, root),
    doctor: () => doctor(args, root),
    info: () => info(args, root),
    down: () => down(args, root),
  };
  const run = commands[args.command];

  if (run === undefined) {
    console.log(`[ERROR] unknown command ${args.command}; run --help`);
    process.exitCode = 2;

    return;
  }

  process.exitCode = await run();
}
