import { createHash } from 'node:crypto';
import {
  lstatSync,
  readdirSync,
  readFileSync,
  renameSync,
  statSync,
  unlinkSync,
  type Stats,
} from 'node:fs';
import { createRequire } from 'node:module';
import { basename, dirname, join } from 'node:path';

export type Binding = Pick<Stats, 'size' | 'mtimeMs'>;

export interface Retired {
  readonly movedAside: string | undefined;
  readonly deleted: readonly string[];
}

// Nx's own rule for reusing a cached copy instead of copying the binding again.
function isFresh(entry: Binding, binding: Binding): boolean {
  return entry.size === binding.size && entry.mtimeMs >= binding.mtimeMs;
}

// A copy a running Nx process still has loaded cannot be deleted yet; a later install retries it.
function deletedIfFree(path: string): boolean {
  try {
    unlinkSync(path);

    return true;
  } catch {
    return false;
  }
}

export function retireStaleEntry(
  entryPath: string,
  binding: Binding,
  now: number,
): Retired {
  const dir = dirname(entryPath);
  const stalePrefix = `${entryPath}.stale-`;
  const deleted = readdirSync(dir)
    .map((name) => join(dir, name))
    .filter((path) => path.startsWith(stalePrefix))
    .filter(deletedIfFree);

  const entry = lstatSync(entryPath, { throwIfNoEntry: false });

  if (entry === undefined || isFresh(entry, binding)) {
    return { movedAside: undefined, deleted };
  }

  const movedAside = `${stalePrefix}${String(now)}`;

  renameSync(entryPath, movedAside);

  return { movedAside, deleted };
}

export interface Located {
  readonly entryPath: string;
  readonly binding: Binding;
}

// Restates the entry name of Nx's native loader (nx/src/native/index.js); the test checks it against Nx. The test
// names the binding package of the platform it runs on.
export async function locateEntry(
  bindingPackage = `@nx/nx-win32-${process.arch}-msvc`,
): Promise<Located | undefined> {
  if (process.env['NX_SKIP_NATIVE_FILE_CACHE'] === 'true') {
    return undefined;
  }

  const { getNativeFileCacheLocationToDelete } = await import(
    'nx/src/native/native-file-cache-location.js'
  );
  const cacheDir = getNativeFileCacheLocationToDelete();

  if (cacheDir === null) {
    return undefined;
  }

  const require = createRequire(import.meta.url);
  const bindingPath = createRequire(require.resolve('nx/src/native')).resolve(
    bindingPackage,
  );
  const hash = createHash('sha256')
    .update(bindingPath)
    .digest('hex')
    .substring(0, 12);
  const entryName = `${nxVersion(require.resolve('nx/package.json'))}-${hash}-${basename(bindingPath)}`;

  return {
    entryPath: join(cacheDir, entryName),
    binding: statSync(bindingPath),
  };
}

export function nxVersion(manifestPath: string): string {
  const manifest: unknown = JSON.parse(readFileSync(manifestPath, 'utf8'));

  if (
    typeof manifest !== 'object' ||
    manifest === null ||
    !('version' in manifest) ||
    typeof manifest.version !== 'string'
  ) {
    throw new Error('nx/package.json names no version.');
  }

  return manifest.version;
}

export async function postinstall(
  platform: string,
  locate: () => Promise<Located | undefined>,
  warn: (line: string) => void,
): Promise<Retired | undefined> {
  if (platform !== 'win32') {
    return undefined;
  }

  try {
    const located = await locate();

    if (located === undefined) {
      return undefined;
    }

    return retireStaleEntry(located.entryPath, located.binding, Date.now());
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);

    warn(
      `nx-native-cache: left the Nx native file cache as it is (${reason.replaceAll(/\s+/g, ' ')})`,
    );

    return undefined;
  }
}

if (import.meta.main) {
  await postinstall(process.platform, locateEntry, (line) => {
    process.stderr.write(`${line}\n`);
  });
}
