import assert from 'node:assert/strict';
import {
  copyFileSync,
  mkdirSync,
  readdirSync,
  utimesSync,
  writeFileSync,
} from 'node:fs';
import { spawnSync } from 'node:child_process';
import { basename, dirname, join } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import {
  locateEntry,
  nxVersion,
  postinstall,
  retireStaleEntry,
} from './nx-native-cache.ts';
import { tempDir } from './temp-dir.ts';

const entryName = '24.0.6-0123456789ab-nx.win32-arm64-msvc.node';

test('a missing entry is left missing and nothing is moved', () => {
  const dir = tempDir('nx-native-cache-');

  const retired = retireStaleEntry(
    join(dir, entryName),
    { size: 4, mtimeMs: 1000 },
    5000,
  );

  assert.deepEqual(retired, { movedAside: undefined, deleted: [] });
  assert.deepEqual(readdirSync(dir), []);
});

function entryOf(dir: string, size: number, mtimeMs: number): string {
  const path = join(dir, entryName);

  writeFileSync(path, 'x'.repeat(size));
  utimesSync(path, mtimeMs / 1000, mtimeMs / 1000);

  return path;
}

test('an entry older than the binding is moved aside under a free name', () => {
  const dir = tempDir('nx-native-cache-');
  const entry = entryOf(dir, 4, 1_000_000);

  const retired = retireStaleEntry(
    entry,
    { size: 4, mtimeMs: 2_000_000 },
    5000,
  );

  assert.deepEqual(retired, {
    movedAside: `${entry}.stale-5000`,
    deleted: [],
  });
  assert.deepEqual(readdirSync(dir), [`${entryName}.stale-5000`]);
});

test('an entry of the binding size and no older than it is left alone', () => {
  const dir = tempDir('nx-native-cache-');
  const entry = entryOf(dir, 4, 2_000_000);

  const retired = retireStaleEntry(
    entry,
    { size: 4, mtimeMs: 2_000_000 },
    5000,
  );

  assert.deepEqual(retired, { movedAside: undefined, deleted: [] });
  assert.deepEqual(readdirSync(dir), [entryName]);
});

test('a newer entry of another size than the binding is moved aside', () => {
  const dir = tempDir('nx-native-cache-');
  const entry = entryOf(dir, 3, 3_000_000);

  const retired = retireStaleEntry(
    entry,
    { size: 4, mtimeMs: 2_000_000 },
    5000,
  );

  assert.equal(retired.movedAside, `${entry}.stale-5000`);
});

test('copies moved aside before are deleted', () => {
  const dir = tempDir('nx-native-cache-');
  const entry = entryOf(dir, 4, 2_000_000);

  writeFileSync(`${entry}.stale-1000`, 'old');
  writeFileSync(join(dir, 'other.node.stale-1000'), 'not ours');

  const retired = retireStaleEntry(
    entry,
    { size: 4, mtimeMs: 2_000_000 },
    5000,
  );

  assert.deepEqual(retired, {
    movedAside: undefined,
    deleted: [`${entry}.stale-1000`],
  });
  assert.deepEqual(readdirSync(dir).toSorted(), [
    entryName,
    'other.node.stale-1000',
  ]);
});

test('a copy moved aside before that cannot be deleted is kept and the entry is still retired', () => {
  const dir = tempDir('nx-native-cache-');
  const entry = entryOf(dir, 4, 1_000_000);

  // A folder stands in for a copy a running process still holds: unlinking it fails.
  mkdirSync(`${entry}.stale-1000`);

  const retired = retireStaleEntry(
    entry,
    { size: 4, mtimeMs: 2_000_000 },
    5000,
  );

  assert.deepEqual(retired, {
    movedAside: `${entry}.stale-5000`,
    deleted: [],
  });
});

test('off Windows the postinstall does nothing', async () => {
  let located = false;

  const retired = await postinstall(
    'linux',
    () => {
      located = true;

      return Promise.resolve(undefined);
    },
    () => {},
  );

  assert.equal(retired, undefined);
  assert.equal(located, false);
});

test('on Windows the postinstall moves the located stale entry aside', async () => {
  const dir = tempDir('nx-native-cache-');
  const entryPath = entryOf(dir, 4, 1_000_000);

  const retired = await postinstall(
    'win32',
    () =>
      Promise.resolve({ entryPath, binding: { size: 4, mtimeMs: 2_000_000 } }),
    () => {},
  );

  assert.match(retired?.movedAside ?? '', /\.stale-\d+$/);
  assert.deepEqual(
    readdirSync(dir).filter((name) => name === entryName),
    [],
  );
});

test('an error becomes one warning line and the postinstall still resolves', async () => {
  const warnings: string[] = [];

  const retired = await postinstall(
    'win32',
    () => Promise.reject(new Error('EBUSY: resource busy')),
    (line) => warnings.push(line),
  );

  assert.equal(retired, undefined);
  assert.equal(warnings.length, 1);
  assert.match(warnings[0] ?? '', /EBUSY: resource busy/);
  assert.doesNotMatch(warnings[0] ?? '', /\n/);
});

// Loads the binding through Nx itself with its cache in `dir`, so Nx names the entry.
function loadThroughNx(dir: string): void {
  const child = spawnSync(
    process.execPath,
    [
      '-e',
      "require(require.resolve('nx/src/native', { paths: [process.cwd()] }))",
    ],
    {
      cwd: join(import.meta.dirname, '..'),
      env: { ...process.env, NX_NATIVE_FILE_CACHE_DIRECTORY: dir },
      encoding: 'utf8',
    },
  );

  assert.equal(child.status, 0, child.stderr);
}

async function withCacheDirectory<T>(
  dir: string,
  run: () => Promise<T>,
): Promise<T> {
  const before = process.env['NX_NATIVE_FILE_CACHE_DIRECTORY'];

  process.env['NX_NATIVE_FILE_CACHE_DIRECTORY'] = dir;

  try {
    return await run();
  } finally {
    if (before === undefined) {
      delete process.env['NX_NATIVE_FILE_CACHE_DIRECTORY'];
    } else {
      process.env['NX_NATIVE_FILE_CACHE_DIRECTORY'] = before;
    }
  }
}

// The binding package Nx loads on this platform; on Windows the one locateEntry names by default.
const hostBindingPackage =
  process.platform === 'linux' ? `@nx/nx-linux-${process.arch}-gnu` : undefined;

test(
  'the located entry is the file Nx writes in its native file cache',
  {
    skip:
      !['win32', 'linux'].includes(process.platform) &&
      'the binding package is named for Windows and Linux only',
  },
  async () => {
    const dir = join(tempDir('nx-native-cache-'), 'cache');

    loadThroughNx(dir);

    const located = await withCacheDirectory(dir, () =>
      locateEntry(hostBindingPackage),
    );

    assert.deepEqual(readdirSync(dir), [basename(located?.entryPath ?? '')]);
    assert.equal(dirname(located?.entryPath ?? ''), dir);
  },
);

test('nothing is located while Nx skips its native file cache', async () => {
  const dir = join(tempDir('nx-native-cache-'), 'cache');

  loadThroughNx(dir);
  process.env['NX_SKIP_NATIVE_FILE_CACHE'] = 'true';

  try {
    assert.equal(await withCacheDirectory(dir, locateEntry), undefined);
  } finally {
    delete process.env['NX_SKIP_NATIVE_FILE_CACHE'];
  }
});

test('nothing is located while the configured cache folder does not exist', async () => {
  const dir = join(tempDir('nx-native-cache-'), 'missing');

  assert.equal(
    await withCacheDirectory(dir, () => locateEntry(hostBindingPackage)),
    undefined,
  );
});

test(
  'off Windows, locating by default fails on the missing Windows binding package',
  { skip: process.platform === 'win32' && 'the Windows binding is installed' },
  async () => {
    const dir = tempDir('nx-native-cache-');

    await assert.rejects(
      withCacheDirectory(dir, () => locateEntry()),
      new RegExp(`@nx/nx-win32-${process.arch}-msvc`),
    );
  },
);

function manifestOf(content: string): string {
  const path = join(tempDir('nx-native-cache-'), 'package.json');

  writeFileSync(path, content);

  return path;
}

test("the Nx version is the manifest's version", () => {
  assert.equal(nxVersion(manifestOf('{"version":"24.1.1"}')), '24.1.1');
});

test('a manifest without a string version is refused', () => {
  for (const content of ['null', '"x"', '{}', '{"version":3}']) {
    assert.throws(
      () => nxVersion(manifestOf(content)),
      { message: 'nx/package.json names no version.' },
      content,
    );
  }
});

test('on Windows the postinstall does nothing and warns nothing when no entry is located', async () => {
  const warnings: string[] = [];

  const retired = await postinstall(
    'win32',
    () => Promise.resolve(undefined),
    (line) => warnings.push(line),
  );

  assert.deepEqual({ retired, warnings }, { retired: undefined, warnings: [] });
});

test('the warning collapses each run of white space in the error to one space', async () => {
  const warnings: string[] = [];

  await postinstall(
    'win32',
    () => Promise.reject(new Error('EBUSY:  resource\n busy')),
    (line) => warnings.push(line),
  );

  assert.deepEqual(warnings, [
    'nx-native-cache: left the Nx native file cache as it is (EBUSY: resource busy)',
  ]);
});

// A copy of the script outside the workspace cannot import Nx, so on Windows its postinstall warns; the preloaded
// module makes the copy see Windows on any host.
function runCopy(args: readonly string[]): {
  status: number | null;
  stderr: string;
} {
  const dir = tempDir('nx-native-cache-copy-');
  const preload = join(dir, 'windows.mjs');
  const script = join(dir, 'nx-native-cache.ts');

  writeFileSync(
    preload,
    "Object.defineProperty(process, 'platform', { value: 'win32' });\n",
  );
  copyFileSync(join(import.meta.dirname, 'nx-native-cache.ts'), script);

  const env = { ...process.env };

  delete env['NX_SKIP_NATIVE_FILE_CACHE'];

  const child = spawnSync(
    process.execPath,
    [
      '--import',
      pathToFileURL(preload).href,
      ...args.map((arg) => arg.replace('<script>', script)),
    ],
    { cwd: dir, env, encoding: 'utf8' },
  );

  return { status: child.status, stderr: child.stderr };
}

test('run as a command on Windows, it writes its warning to stderr as one line and exits 0', () => {
  const { status, stderr } = runCopy(['<script>']);

  assert.equal(status, 0);
  assert.match(
    stderr,
    /^nx-native-cache: left the Nx native file cache as it is \(.+\)\n$/,
  );
});

test('imported as a module on Windows, it does not run its postinstall', () => {
  assert.deepEqual(
    runCopy([
      '--input-type=module',
      '--eval',
      "await import('./nx-native-cache.ts');",
    ]),
    { status: 0, stderr: '' },
  );
});
