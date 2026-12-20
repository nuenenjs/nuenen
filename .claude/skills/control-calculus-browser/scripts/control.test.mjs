// @ts-check
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'node:test';
import { asRecord, findRoot } from './fingerprint.ts';
import { snapshot } from './proctree.ts';
import {
  doctor,
  down,
  identity,
  pickPorts,
  resolveTestFile,
  slotPorts,
  up,
} from './control.mjs';

const root = findRoot(fileURLToPath(new URL('..', import.meta.url)));
const noHolder = () => 'held by PID 1';
const doctorArgs = {
  command: 'doctor',
  file: undefined,
  url: undefined,
  json: true,
  help: false,
  ports: new Map(),
};

describe('pickPorts', () => {
  it('takes ports from the OS after ten busy slots', async () => {
    /** @type {number[]} */
    const probed = [];
    const picked = await pickPorts({
      firstSlot: 0,
      worktree: false,
      set: new Map(),
      isFree: (port) => {
        probed.push(port);

        return Promise.resolve(false);
      },
      osPorts: (count) => Promise.resolve([50001, 50002].slice(0, count)),
      holder: noHolder,
    });

    assert.deepEqual(picked, {
      slot: 'os',
      ports: [
        { name: 'api', port: 50001, kind: 'derived', reason: 'os-assigned' },
        { name: 'cdp', port: 50002, kind: 'derived', reason: 'os-assigned' },
      ],
    });
    assert.equal(new Set(probed.filter((port) => port % 10 === 5)).size, 10);
  });

  it('falls back to the next slot and says why', async () => {
    const busy = new Set(Object.values(slotPorts(0)));
    const picked = await pickPorts({
      firstSlot: 0,
      worktree: false,
      set: new Map(),
      isFree: (port) => Promise.resolve(!busy.has(port)),
      osPorts: () => Promise.reject(new Error('unused')),
      holder: noHolder,
    });

    assert.ok('slot' in picked);
    assert.equal(picked.slot, 1);
    assert.equal(picked.ports[0]?.port, slotPorts(1).api);
    assert.match(
      picked.ports[0].reason ?? '',
      /^fell back from 63315: api 63315: held by PID 1/,
    );
  });

  it('refuses a documented port set by hand from a worktree', async () => {
    const picked = await pickPorts({
      firstSlot: 3,
      worktree: true,
      set: new Map([['api', { port: 63315, source: '--port api=63315' }]]),
      isFree: () => Promise.resolve(true),
      osPorts: () => Promise.reject(new Error('unused')),
      holder: noHolder,
    });

    assert.ok('error' in picked);
    assert.match(
      picked.error,
      /documented \(slot 0\) port, refused from a worktree/,
    );
  });

  it('refuses a busy port set by hand and names the holder and the flag', async () => {
    const picked = await pickPorts({
      firstSlot: 0,
      worktree: false,
      set: new Map([['api', { port: 50000, source: '--port api=50000' }]]),
      isFree: () => Promise.resolve(false),
      osPorts: () => Promise.reject(new Error('unused')),
      holder: noHolder,
    });

    assert.ok('error' in picked);
    assert.match(picked.error, /--port api=50000 is busy: held by PID 1/);
  });

  it('never gives a worktree slot 0', async () => {
    const picked = await pickPorts({
      firstSlot: 40,
      worktree: true,
      set: new Map(),
      isFree: (port) => Promise.resolve(port !== slotPorts(40).api),
      osPorts: () => Promise.reject(new Error('unused')),
      holder: noHolder,
    });

    assert.ok('slot' in picked);
    assert.equal(picked.slot, 1);
  });
});

/**
 * A throwaway checkout whose recorded instance ran one file, with its state file written from `stateText`
 * (the given text, or a state that points at the log and the report).
 * @param {import('node:test').TestContext} t
 * @param {string} reportText
 * @param {string} [stateText]
 */
function fakeCheckout(t, reportText, stateText) {
  const checkout = mkdtempSync(join(tmpdir(), 'control-doctor-'));
  t.after(() => {
    rmSync(checkout, { recursive: true, force: true });
  });
  mkdirSync(join(checkout, '.git'));
  const stateDir = join(checkout, 'tmp', 'control-calculus-browser', 'state');
  mkdirSync(stateDir, { recursive: true });
  const logFile = join(checkout, 'vitest.log');
  const resultsFile = join(checkout, 'results.json');
  writeFileSync(logFile, 'Waiting for file changes\n');
  writeFileSync(resultsFile, reportText);
  const { flow, session } = identity(checkout);
  writeFileSync(
    join(stateDir, `${flow}.json`),
    stateText ??
      JSON.stringify({
        version: 1,
        flow,
        session,
        pid: 0,
        startedAt: '2026-12-20T00:00:00.000Z',
        command: [],
        slot: 0,
        ports: [],
        url: 'http://localhost:1/',
        cdpUrl: 'http://127.0.0.1:1',
        file: 'src/skip.test.ts',
        evidenceDir: checkout,
        logFile,
        resultsFile,
        tree: [],
      }),
  );

  return checkout;
}

describe('doctor', () => {
  it('reports a half-written JSON report as a failing run line, exit 1', async (t) => {
    const checkout = fakeCheckout(t, '{"numPassedTests": 3, "testRes');
    const printed = t.mock.method(console, 'log', () => undefined);

    const code = await doctor(doctorArgs, checkout);

    assert.equal(code, 1);
    const output = String(printed.mock.calls[0]?.arguments[0]);
    assert.match(
      output,
      /"name":"run","status":"fail","detail":"[^"]*not valid JSON/,
    );
  });

  it('refuses a half-written state file with a message, exit 2', async (t) => {
    const checkout = fakeCheckout(t, '{}', '{"version": 1, "flo');
    const printed = t.mock.method(console, 'log', () => undefined);

    const code = await doctor(doctorArgs, checkout);

    assert.equal(code, 2);
    assert.match(
      String(printed.mock.calls[0]?.arguments[0]),
      /"error":"the state file [^"]* is not valid JSON/,
    );
  });
});

/**
 * A node process that idles until stopped. With `watch`, it exits early and writes `<watch>.removed-first` if the
 * file `watch` disappears while it still runs, so a state file removed before its process was stopped shows.
 * @param {import('node:test').TestContext} t
 * @param {string} [watch]
 */
function standIn(t, watch) {
  const script = watch
    ? "const fs = require('node:fs'); const [f] = process.argv.slice(1); setInterval(() => { if (!fs.existsSync(f)) { fs.writeFileSync(f + '.removed-first', ''); process.exit(0); } }, 20);"
    : 'setInterval(() => {}, 1000);';
  const notBefore = Date.now();
  const child = spawn(
    process.execPath,
    ['-e', script, ...(watch ? [watch] : [])],
    { stdio: 'ignore', windowsHide: true },
  );
  const notAfter = Date.now();
  /** @type {Promise<void>} */
  const exited = new Promise((done) => {
    child.once('exit', () => {
      done();
    });
  });
  t.after(() => {
    child.kill();
  });
  const record = snapshot(child.pid ?? 0, { notBefore, notAfter })[0];
  assert.ok(record, 'the stand-in process was not found in the process table');

  return { child, exited, record };
}

/**
 * A checkout whose state file records a launcher that has exited, two child processes that still run as
 * recorded, and one running process whose start time no longer matches its record.
 * @param {import('node:test').TestContext} t
 */
async function launcherDied(t) {
  const checkout = fakeCheckout(t, '{}');
  const stateFile = join(
    checkout,
    'tmp',
    'control-calculus-browser',
    'state',
    `${identity(checkout).flow}.json`,
  );
  const launcher = standIn(t);
  launcher.child.kill();
  await launcher.exited;
  const children = [standIn(t, stateFile), standIn(t, stateFile)];
  const stray = standIn(t);
  writeFileSync(
    stateFile,
    JSON.stringify({
      ...asRecord(JSON.parse(readFileSync(stateFile, 'utf8'))),
      pid: launcher.record.pid,
      tree: [
        launcher.record,
        ...children.map((entry) => entry.record),
        { ...stray.record, start: stray.record.start - 5_000 },
      ],
    }),
  );

  return { checkout, stateFile, children, stray };
}

/**
 * Whether a process with the PID still runs.
 * @param {number} pid
 */
function running(pid) {
  try {
    process.kill(pid, 0);

    return true;
  } catch {
    return false;
  }
}

describe('a launcher that has died', () => {
  it('down stops the recorded processes when the launcher has died', async (t) => {
    const { checkout, stateFile, children, stray } = await launcherDied(t);
    const printed = t.mock.method(console, 'log', () => undefined);

    const code = await down({ ...doctorArgs, command: 'down' }, checkout);

    const output = String(printed.mock.calls[0]?.arguments[0]);
    await Promise.all(children.map((entry) => entry.exited));
    assert.equal(code, 0);
    children.forEach(({ record }) => {
      assert.match(
        output,
        new RegExp(`\\[OK\\] stopped PID ${String(record.pid)} `),
      );
    });
    assert.equal(existsSync(`${stateFile}.removed-first`), false);
    assert.equal(existsSync(stateFile), false);
    assert.equal(running(stray.record.pid), true);
    assert.match(
      output,
      new RegExp(`reused: PID ${String(stray.record.pid)} `),
    );
  });

  it('up stops the recorded processes when the launcher has died', async (t) => {
    const { checkout, stateFile, children, stray } = await launcherDied(t);
    const printed = t.mock.method(console, 'log', () => undefined);

    const code = await up(
      { ...doctorArgs, command: 'up', json: false },
      checkout,
    );

    const output = printed.mock.calls
      .map((call) => String(call.arguments[0]))
      .join('\n');
    await Promise.all(children.map((entry) => entry.exited));
    assert.equal(code, 2);
    assert.match(output, /\[ERROR\] up needs --file/);
    children.forEach(({ record }) => {
      assert.match(
        output,
        new RegExp(`\\[OK\\] stopped PID ${String(record.pid)} `),
      );
    });
    assert.equal(existsSync(`${stateFile}.removed-first`), false);
    assert.equal(existsSync(stateFile), false);
    assert.equal(running(stray.record.pid), true);
    assert.match(
      output,
      new RegExp(`reused: PID ${String(stray.record.pid)} `),
    );
  });
});

describe('the command line', () => {
  it('prints the usage with --help and exits 0', () => {
    const result = spawnSync(
      process.execPath,
      [fileURLToPath(new URL('control.mjs', import.meta.url)), '--help'],
      { encoding: 'utf8' },
    );

    assert.equal(result.status, 0);
    assert.match(result.stdout, /^usage: node \S+control\.mjs <command>/);
  });
});

describe('resolveTestFile', () => {
  it('accepts one package test file by either path', () => {
    assert.deepEqual(resolveTestFile(root, 'src/skip.test.ts'), {
      file: 'src/skip.test.ts',
    });
    assert.deepEqual(
      resolveTestFile(root, 'packages/calculus/src/skip.test.ts'),
      { file: 'src/skip.test.ts' },
    );
  });

  it('refuses a file that is not a test file of the package', () => {
    const result = resolveTestFile(root, 'packages/calculus/src/index.ts');

    assert.ok('error' in result);
    assert.match(
      result.error,
      /only a \.test\.ts file under packages\/calculus\/src/,
    );
  });

  it('refuses a missing --file', () => {
    assert.ok('error' in resolveTestFile(root, undefined));
  });
});
