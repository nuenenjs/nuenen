import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';

export interface Roots {
  readonly repos: readonly string[];
  readonly workspaces: readonly string[];
  readonly worktreeRoot: string | undefined;
  readonly home: string;
}

function escapeRegExp(text: string): string {
  return text.replaceAll(/[\\^$.*+?()[\]{}|]/g, '\\$&');
}

// JSON-escaped text first: there a single backslash starts an escape such as `\n`, never a separator.
const separators: readonly string[] = [
  String.raw`(?:\\\\|/)`,
  String.raw`[\\/]`,
];

// A root ends unless a name character continues it; a dot continues it only before another one (`repo.old`, not
// the full stop of a sentence).
const rootEnd = String.raw`(?!\.?[\p{L}\p{N}_~-])`;

// One folder or file name after a root. A name with a space, a colon or a quote ends the localized part there
// (`:12:9` of a stack frame, the quote that closes a JSON string).
const pathName = String.raw`[^\\/:\s"'\x60]+`;

interface Replacement {
  readonly root: string;
  readonly hexFolders: number;
  readonly bare: string;
  readonly prefix: string;
}

function rootPattern(
  { root, hexFolders }: Replacement,
  separator: string,
): string {
  const hexPattern = `(?:${separator}[0-9a-f]+){${String(hexFolders)}}`;

  return `${root.split(/[\\/]/).map(escapeRegExp).join(separator)}${hexPattern}${rootEnd}`;
}

function replaceUnder(
  text: string,
  replacement: Replacement,
  separator: string,
): string {
  const { bare, prefix } = replacement;

  return text.replaceAll(
    new RegExp(
      `${rootPattern(replacement, separator)}((?:${separator}${pathName})*)`,
      'giu',
    ),
    (_match: string, rest: unknown) =>
      rest === ''
        ? bare
        : `${prefix}${String(rest)
            .replaceAll(new RegExp(separator, 'g'), '/')
            .slice(1)}`,
  );
}

const worktreeMarker = '<gsd-worktree-root>';

export function localizePaths(text: string, roots: Roots): string {
  const { worktreeRoot } = roots;
  // GSD Path places each workspace two hex folders below its worktree root.
  const workspaces = [
    ...roots.workspaces.map((root) => ({ root, hexFolders: 0 })),
    ...(worktreeRoot === undefined
      ? []
      : [{ root: worktreeRoot, hexFolders: 2 }]),
  ];
  const replacements: readonly Replacement[] = [
    // The deepest root first, so a worktree nested in the primary checkout wins.
    ...roots.repos
      .toSorted((left, right) => right.length - left.length)
      .map((root) => ({ root, hexFolders: 0, bare: '.', prefix: '' })),
    ...workspaces.map((workspace) => ({
      ...workspace,
      bare: worktreeMarker,
      prefix: `${worktreeMarker}/`,
    })),
    { root: roots.home, hexFolders: 0, bare: '~', prefix: '~/' },
  ];

  return separators.reduce(
    (result, separator) =>
      replacements.reduce(
        (partial, replacement) => replaceUnder(partial, replacement, separator),
        result,
      ),
    text,
  );
}

export interface Io {
  readonly cwd: string;
  readonly env: Readonly<Record<string, string | undefined>>;
  readonly home: string;
  readonly input: () => string;
  readonly write: (text: string) => void;
  readonly warn: (line: string) => void;
}

const usage = 'usage: node tools/local-paths.ts --clean';

function runGit(cwd: string, args: readonly string[]): string {
  const child = spawnSync('git', args, { cwd, encoding: 'utf8' });

  if (child.status !== 0) {
    throw new Error(
      `git ${args.join(' ')} failed: ${child.error?.message ?? child.stderr.trim()}`,
    );
  }

  return child.stdout.trim();
}

function receiptRoot(path: string): string {
  const receipt: unknown = JSON.parse(readFileSync(path, 'utf8'));

  if (
    typeof receipt !== 'object' ||
    receipt === null ||
    !('root' in receipt) ||
    typeof receipt.root !== 'string'
  ) {
    throw new Error(`${path} names no root.`);
  }

  return receipt.root;
}

// GSD Path's placement receipts, one per workspace; none until GSD Path places one.
function workspaceRoots(receipts: string): readonly string[] {
  if (!existsSync(receipts)) {
    return [];
  }

  return readdirSync(receipts)
    .filter((name) => name.endsWith('.json'))
    .map((name) => receiptRoot(join(receipts, name)));
}

export function localRoots(
  cwd: string,
  env: Readonly<Record<string, string | undefined>>,
  home: string,
): Roots {
  const [commonDir = '', topLevel = ''] = runGit(cwd, [
    'rev-parse',
    '--path-format=absolute',
    '--git-common-dir',
    '--show-toplevel',
  ]).split('\n');

  return {
    repos: [dirname(commonDir), topLevel],
    workspaces: workspaceRoots(join(commonDir, 'gsd-path', 'workspaces')),
    worktreeRoot: env['GSD_PATH_WORKTREE_ROOT'] || undefined,
    home,
  };
}

export function main(args: readonly string[], io: Io): number {
  if (args.length !== 1 || args[0] !== '--clean') {
    io.warn(`local-paths: unknown argument: ${args.join(' ')}; ${usage}`);

    return 2;
  }

  // A filter marked required stops the commit on a non-zero exit instead of storing the raw text.
  try {
    io.write(localizePaths(io.input(), localRoots(io.cwd, io.env, io.home)));

    return 0;
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);

    io.warn(`local-paths: ${reason.replaceAll(/\s+/g, ' ')}`);

    return 1;
  }
}

if (import.meta.main) {
  process.exitCode = main(process.argv.slice(2), {
    cwd: process.cwd(),
    env: process.env,
    home: homedir(),
    input: () => readFileSync(0, 'utf8'),
    write: (text) => {
      process.stdout.write(text);
    },
    warn: (line) => {
      process.stderr.write(`${line}\n`);
    },
  });
}
