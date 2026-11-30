import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { posix } from 'node:path';

export interface Project {
  readonly name: string;
  readonly root: string;
}

export interface Workspace {
  readonly projects: () => readonly Project[];
  readonly trackedFiles: () => readonly string[];
  readonly readConfig: (path: string) => string | undefined;
}

export interface Shard {
  readonly project: string;
  readonly file: string;
}

export type ShardsResult =
  | { readonly ok: true; readonly shards: readonly Shard[] }
  | { readonly ok: false; readonly reason: string };

export function mutateShards(
  files: string,
  workspace: Workspace,
): ShardsResult {
  const tracked = workspace.trackedFiles();
  const named = files.split(' ').filter((file) => file !== '');
  const untracked = named.find((file) => !tracked.includes(file));

  if (untracked !== undefined) {
    return { ok: false, reason: `${untracked} is not a tracked file.` };
  }

  const candidates = named.length === 0 ? tracked : named;
  const configured = workspace
    .projects()
    .toSorted((a, b) => (a.name < b.name ? -1 : 1))
    .map((project) => configuredProject(project, workspace));
  const refusal = configured.find((project) => typeof project === 'string');

  if (refusal !== undefined) {
    return { ok: false, reason: refusal };
  }

  const shards = configured
    .filter((project) => typeof project !== 'string')
    .flatMap(({ name, root, patterns }) =>
      selected(patterns, root, candidates)
        .toSorted()
        .map((file) => ({ project: name, file })),
    );
  const ownersOf = (file: string): readonly string[] =>
    shards.filter((shard) => shard.file === file).map(({ project }) => project);
  const unselected = named.find((file) => ownersOf(file).length === 0);

  if (unselected !== undefined) {
    return {
      ok: false,
      reason: `No project's StrykerJS config selects ${unselected}.`,
    };
  }

  const shared = named.find((file) => ownersOf(file).length > 1);

  if (shared !== undefined) {
    return {
      ok: false,
      reason: `The StrykerJS configs of ${ownersOf(shared).join(' and ')} both select ${shared}.`,
    };
  }

  if (shards.length === 0) {
    return { ok: false, reason: 'No project has a file to mutate.' };
  }

  return { ok: true, shards };
}

const lineRange = /:\d+(?::\d+)?-\d+(?::\d+)?$/;

interface ConfiguredProject extends Project {
  readonly patterns: readonly string[];
}

function configuredProject(
  { name, root }: Project,
  workspace: Workspace,
): ConfiguredProject | string {
  const configPath = posix.join(root, 'stryker.config.json');
  const text = workspace.readConfig(configPath);

  if (text === undefined) {
    return `The project ${name} has no StrykerJS config at ${configPath}.`;
  }

  const patterns = patternsOf(text);

  if (patterns === undefined) {
    return `The project ${name} has an invalid StrykerJS config at ${configPath}.`;
  }

  const ranged = patterns.find((pattern) => lineRange.test(pattern));

  if (ranged !== undefined) {
    return `The pattern ${ranged} has a line range, which a shard of one whole file cannot keep.`;
  }

  return { name, root, patterns };
}

function patternsOf(text: string): readonly string[] | undefined {
  let config: unknown;

  try {
    config = JSON.parse(text);
  } catch {
    return undefined;
  }

  if (
    typeof config !== 'object' ||
    config === null ||
    !('mutate' in config) ||
    !Array.isArray(config.mutate)
  ) {
    return undefined;
  }

  const mutate: readonly unknown[] = config.mutate;
  const patterns = mutate.filter((pattern) => typeof pattern === 'string');

  return patterns.length === mutate.length ? patterns : undefined;
}

function selected(
  patterns: readonly string[],
  root: string,
  tracked: readonly string[],
): readonly string[] {
  const prefix = root === '.' ? '' : `${root}/`;

  return tracked.filter(
    (file) =>
      file.startsWith(prefix) &&
      matchesInOrder(file.slice(prefix.length), patterns),
  );
}

function matchesInOrder(path: string, patterns: readonly string[]): boolean {
  return patterns.reduce(
    (isSelected, pattern) =>
      pattern.startsWith('!')
        ? isSelected && !posix.matchesGlob(path, pattern.slice(1))
        : isSelected || posix.matchesGlob(path, pattern),
    false,
  );
}

function run(command: string, args: readonly string[]): string {
  const child = spawnSync(command, args, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    maxBuffer: 64 * 1024 * 1024,
  });

  if (child.status !== 0) {
    throw new Error(
      `${args.join(' ')} failed: ${child.error?.message ?? child.stderr.trim()}`,
    );
  }

  return child.stdout;
}

function nx(args: readonly string[]): unknown {
  return JSON.parse(
    run(process.execPath, ['node_modules/nx/dist/bin/nx.js', ...args]),
  );
}

const repository: Workspace = {
  projects: () => {
    const printed = nx([
      'show',
      'projects',
      '--with-target',
      'mutate',
      '--json',
    ]);
    const values: readonly unknown[] = Array.isArray(printed) ? printed : [];
    const names = values.filter((name) => typeof name === 'string');

    if (!Array.isArray(printed) || names.length !== values.length) {
      throw new Error('nx show projects did not print a JSON array of names.');
    }

    return names.map((name) => {
      const project = nx(['show', 'project', name, '--json']);

      if (
        typeof project !== 'object' ||
        project === null ||
        !('root' in project) ||
        typeof project.root !== 'string'
      ) {
        throw new Error(`nx show project ${name} printed no root.`);
      }

      return { name, root: project.root };
    });
  },
  trackedFiles: () =>
    run('git', ['ls-files', '-z'])
      .split('\0')
      .filter((file) => file !== ''),
  readConfig: (path) => {
    try {
      return readFileSync(path, 'utf8');
    } catch (error) {
      if (
        error instanceof Error &&
        'code' in error &&
        error.code === 'ENOENT'
      ) {
        return undefined;
      }

      throw error;
    }
  },
};

if (import.meta.main) {
  try {
    const result = mutateShards(process.argv[2] ?? '', repository);

    if (result.ok) {
      process.stdout.write(`${JSON.stringify(result.shards)}\n`);
    } else {
      process.stderr.write(`mutate-shards: ${result.reason}\n`);
      process.exitCode = 1;
    }
  } catch (error) {
    process.stderr.write(
      `mutate-shards: ${error instanceof Error ? error.message : String(error)}\n`,
    );
    process.exitCode = 1;
  }
}
