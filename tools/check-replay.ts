import { execFileSync, spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { stripVTControlCharacters } from 'node:util';

export interface Pass {
  readonly status: number | null;
  readonly output: string;
}

// Nx prints `> nx run <task>` per task, behind a GitHub Actions group marker on a runner, with the cache status in
// brackets when it replayed the task.
const taskHeader =
  /^(?:(?:::group::|##\[group\])\S*\s+)?(?:>|\S)?\s*nx run (\S+?)(?:\s+\[(local cache|remote cache|existing outputs match the cache, left as is)\])?\s*$/u;

function tasksOf(output: string): ReadonlyMap<string, boolean> {
  return new Map(
    stripVTControlCharacters(output)
      .split(/\r?\n/)
      .map((line) => taskHeader.exec(line))
      .filter((match) => match !== null)
      .map(([, task = '', status]) => [task, status !== undefined]),
  );
}

export function replayProblems(
  first: Pass,
  second: Pass,
  uncached: readonly string[],
): readonly string[] {
  const exits = (
    [
      ['first', first],
      ['second', second],
    ] as const
  )
    .filter(([, pass]) => pass.status !== 0)
    .map(([name, pass]) => `The ${name} pass exited ${String(pass.status)}.`);
  const firstTasks = tasksOf(first.output);
  const secondTasks = tasksOf(second.output);
  const unmatched = [...new Set([...firstTasks.keys(), ...secondTasks.keys()])]
    .filter((task) => firstTasks.has(task) !== secondTasks.has(task))
    .map((task) => `The task ${task} ran in one pass only.`);
  const none =
    firstTasks.size === 0 && secondTasks.size === 0
      ? ['Neither pass printed a task.']
      : [];
  const wrongReplays = [...secondTasks].flatMap(([task, replayed]) => {
    const cached = !uncached.includes(task);

    if (cached && !replayed) {
      return [`The cached task ${task} ran again in the second pass.`];
    }

    if (!cached && replayed) {
      return [
        `The uncached task ${task} replayed in the second pass instead of running again.`,
      ];
    }

    return [];
  });

  return [...exits, ...none, ...unmatched, ...wrongReplays];
}

// Without static, Nx prints no task header outside a terminal, so there is nothing to read.
const modes: ReadonlyMap<string, readonly string[]> = new Map([
  ['ci', ['-c', 'ci', '--output-style=static']],
  ['store', ['-p', 'tooling', '--output-style=static']],
]);

const nxBin = 'node_modules/nx/dist/bin/nx.js';

// package.json's `check:targets` script owns the target list: `nx run-many -t <target>...`.
function checkTargets(): readonly string[] {
  const manifest: unknown = JSON.parse(readFileSync('package.json', 'utf8'));
  const script =
    typeof manifest === 'object' &&
    manifest !== null &&
    'scripts' in manifest &&
    typeof manifest.scripts === 'object' &&
    manifest.scripts !== null &&
    'check:targets' in manifest.scripts &&
    typeof manifest.scripts['check:targets'] === 'string'
      ? manifest.scripts['check:targets']
      : '';
  const [nx, runMany, t, ...targets] = script.trim().split(/\s+/);

  if (
    nx !== 'nx' ||
    runMany !== 'run-many' ||
    t !== '-t' ||
    targets.length === 0 ||
    targets.some((target) => target.startsWith('-'))
  ) {
    throw new Error(
      `package.json's check:targets script is not "nx run-many -t <target>...": ${JSON.stringify(script)}`,
    );
  }

  return targets;
}

// Each chunk reaches the step log as it arrives, so a pass the job's time limit stops still leaves its output.
export async function nxPass(
  args: readonly string[],
  node: string = process.execPath,
): Promise<Pass> {
  const child = spawn(node, [nxBin, ...args]);
  let stdout = '';
  let stderr = '';

  child.stdout.setEncoding('utf8').on('data', (chunk: string) => {
    stdout += chunk;
    process.stdout.write(chunk);
  });
  child.stderr.setEncoding('utf8').on('data', (chunk: string) => {
    stderr += chunk;
    process.stderr.write(chunk);
  });

  const status = await new Promise<number | null>((resolve, reject) => {
    child.once('error', reject);
    child.once('close', resolve);
  });

  return { status, output: `${stdout}\n${stderr}` };
}

function uncachedTargets(output: string): readonly string[] {
  const projects = new Set(
    [...tasksOf(output).keys()].map((task) => task.split(':')[0] ?? ''),
  );

  return [...projects].flatMap((project) => {
    const shown: unknown = JSON.parse(
      execFileSync(
        process.execPath,
        [nxBin, 'show', 'project', project, '--json'],
        { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
      ),
    );

    if (
      typeof shown !== 'object' ||
      shown === null ||
      !('targets' in shown) ||
      typeof shown.targets !== 'object' ||
      shown.targets === null
    ) {
      throw new Error(`nx show project ${project} printed no targets.`);
    }

    return Object.entries(shown.targets).flatMap(
      ([name, target]: [string, unknown]) => {
        if (
          typeof target === 'object' &&
          target !== null &&
          'cache' in target &&
          target.cache === true
        ) {
          return [];
        }

        const configurations =
          typeof target === 'object' &&
          target !== null &&
          'configurations' in target &&
          typeof target.configurations === 'object' &&
          target.configurations !== null
            ? Object.keys(target.configurations)
            : [];

        return [name, ...configurations.map((key) => `${name}:${key}`)].map(
          (task) => `${project}:${task}`,
        );
      },
    );
  });
}

if (import.meta.main) {
  const [mode = '', ...args] = process.argv.slice(2);
  const options = modes.get(mode);

  if (options === undefined) {
    process.stderr.write(
      'usage: node tools/check-replay.ts ci --projects=<project> [nx options] | store [nx options]\n',
    );
    process.exitCode = 1;
  } else {
    const command = ['run-many', '-t', ...checkTargets(), ...options, ...args];
    const first = await nxPass(command);
    // A failed first pass ends the run: a second one would only spend the job's time limit.
    const second = first.status === 0 ? await nxPass(command) : undefined;
    const { problems, tasks } =
      second === undefined
        ? {
            problems: [`The first pass exited ${String(first.status)}.`],
            tasks: [],
          }
        : {
            problems: replayProblems(
              first,
              second,
              uncachedTargets(first.output),
            ),
            tasks: [...tasksOf(second.output)],
          };

    if (problems.length === 0) {
      const list = (replayed: boolean): string =>
        tasks
          .filter(([, hit]) => hit === replayed)
          .map(([task]) => task)
          .join(', ') || 'none';

      process.stdout.write(
        `check-replay ${mode}: both passes exited 0; the second replayed ${list(true)} and ran ${list(false)} again.\n`,
      );
    } else {
      process.stderr.write(
        problems
          .map((problem) => `check-replay ${mode}: ${problem}\n`)
          .join(''),
      );
      process.exitCode = 1;
    }
  }
}
