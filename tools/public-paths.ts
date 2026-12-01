import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export interface Finding {
  readonly line: number;
  readonly prefix: string;
}

// Users under a Windows drive (separators `\`, `/` or JSON's `\\`), a Git Bash drive or the root, or /home, then the
// account segment; a match that continues a longer path or URL (a name character before it) does not count.
const homePath =
  /(?<![\p{L}\p{N}_.~-])(?:(?:[a-z]:(?:\\\\|[\\/])|(?:\/[a-z])?\/)users|\/home)(?:\\\\|[\\/])([\p{L}\p{N}_.~$@+-]+)/giu;

export const placeholderAccounts: readonly string[] = [
  'u',
  'Some',
  '<user>',
  'user',
  'runner',
  '...',
];

export function findHomePaths(text: string): readonly Finding[] {
  return text.split('\n').flatMap((content, index) =>
    [...content.matchAll(homePath)]
      .filter((match) => !placeholderAccounts.includes(match[1] ?? ''))
      .map((match) => ({
        line: index + 1,
        prefix: match[0],
      })),
  );
}

// The git-ignored sealed store is never read, even if a file in it is ever staged.
const storeFolder = '.oracle/';

// Git's own test for a binary file: a NUL byte in the first 8000 bytes.
function reportLines(path: string, content: Buffer): readonly string[] {
  if (content.subarray(0, 8000).includes(0)) {
    return [];
  }

  return findHomePaths(content.toString('utf8')).map(
    ({ line, prefix }) =>
      `${path}:${String(line)}: home-folder path ${prefix.replace(/[^\\/]+$/, '<account>')}`,
  );
}

function runGit(cwd: string, args: readonly string[]): Buffer {
  const child = spawnSync('git', args, {
    cwd,
    maxBuffer: 256 * 1024 * 1024,
  });

  if (child.status !== 0) {
    throw new Error(
      `git ${args.join(' ')} failed: ${child.error?.message ?? child.stderr.toString('utf8').trim()}`,
    );
  }

  return child.stdout;
}

interface Source {
  readonly listArgs: readonly string[];
  readonly read: (path: string) => Buffer;
}

const usage = 'usage: node tools/public-paths.ts [--staged | --rev <commit>]';

function sourceFor(args: readonly string[], cwd: string): Source | string {
  const [option, commit, ...rest] = args;

  if (option === undefined) {
    return {
      listArgs: ['ls-files', '-z'],
      read: (path) => readFileSync(join(cwd, path)),
    };
  }

  if (option === '--staged' && commit === undefined) {
    return {
      listArgs: ['diff', '--cached', '--name-only', '-z', '--diff-filter=ACMR'],
      read: (path) => runGit(cwd, ['show', `:${path}`]),
    };
  }

  if (option === '--rev' && commit !== undefined && rest.length === 0) {
    return {
      listArgs: ['ls-tree', '-r', '-z', '--name-only', commit],
      read: (path) => runGit(cwd, ['show', `${commit}:${path}`]),
    };
  }

  return `unknown argument: ${args.join(' ')}; ${usage}`;
}

export function main(
  args: readonly string[],
  cwd: string,
  write: (line: string) => void,
  warn: (line: string) => void,
): number {
  const source = sourceFor(args, cwd);

  if (typeof source === 'string') {
    warn(`public-paths: ${source}`);

    return 2;
  }

  const { listArgs, read } = source;

  try {
    const paths = runGit(cwd, listArgs)
      .toString('utf8')
      .split('\0')
      .filter((path) => path !== '' && !path.startsWith(storeFolder));
    const findings = paths.flatMap((path) => reportLines(path, read(path)));

    findings.forEach(write);

    return findings.length === 0 ? 0 : 1;
  } catch (error) {
    warn(
      `public-paths: ${error instanceof Error ? error.message : String(error)}`,
    );

    return 2;
  }
}

if (import.meta.main) {
  process.exitCode = main(
    process.argv.slice(2),
    process.cwd(),
    (line) => {
      process.stdout.write(`${line}\n`);
    },
    (line) => {
      process.stderr.write(`${line}\n`);
    },
  );
}
