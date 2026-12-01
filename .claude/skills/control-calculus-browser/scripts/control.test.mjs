// @ts-check
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'node:test';
import { findRoot } from './fingerprint.ts';
import { pickPorts, resolveTestFile, slotPorts } from './control.mjs';

const root = findRoot(fileURLToPath(new URL('..', import.meta.url)));
const noHolder = () => 'held by PID 1';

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
      picked.ports[0]?.reason ?? '',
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
