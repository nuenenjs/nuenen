import { execFileSync, spawnSync } from 'node:child_process';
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
    const cached = !uncached.includes(task.split(':').slice(0, 2).join(':'));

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

const modes: Readonly<Record<string, readonly string[]>> = {
  ci: ['run', 'check:targets', '--', '-c', 'ci'],
  // Without static, Nx prints no task header outside a terminal, so there is nothing to read.
  store: [
    'exec',
    '--',
    'nx',
    'run-many',
    '-t',
    'test',
    'overlap',
    '-p',
    'tooling',
    '--output-style=static',
  ],
};

export function npm(
  args: readonly string[],
  platform: string = process.platform,
): Pass {
  const options = {
    encoding: 'utf8',
    stdio: 'pipe',
    maxBuffer: 256 * 1024 * 1024,
  } as const;
  // shortcut: Windows starts npm.cmd only through a shell, so the arguments are joined unquoted; fine for the
  // flags and project names this script passes, quote them if one ever holds a space.
  const child =
    platform === 'win32'
      ? spawnSync(['npm', ...args].join(' '), { ...options, shell: true })
      : spawnSync('npm', args, options);

  process.stdout.write(child.stdout);
  process.stderr.write(child.stderr);

  return { status: child.status, output: `${child.stdout}\n${child.stderr}` };
}

function uncachedTargets(output: string): readonly string[] {
  const projects = new Set(
    [...tasksOf(output).keys()].map((task) => task.split(':')[0] ?? ''),
  );

  return [...projects].flatMap((project) => {
    const shown: unknown = JSON.parse(
      execFileSync(
        process.execPath,
        [
          'node_modules/nx/dist/bin/nx.js',
          'show',
          'project',
          project,
          '--json',
        ],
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

    return Object.entries(shown.targets)
      .filter(
        ([, target]: [string, unknown]) =>
          typeof target !== 'object' ||
          target === null ||
          !('cache' in target) ||
          target.cache !== true,
      )
      .map(([name]) => `${project}:${name}`);
  });
}

if (import.meta.main) {
  const [mode = '', ...args] = process.argv.slice(2);
  const command = modes[mode];

  if (command === undefined) {
    process.stderr.write(
      'usage: node tools/check-replay.ts ci --projects=<project> [nx options] | store [nx options]\n',
    );
    process.exitCode = 1;
  } else {
    const first = npm([...command, ...args]);
    const second = npm([...command, ...args]);
    const problems = replayProblems(
      first,
      second,
      uncachedTargets(first.output),
    );

    if (problems.length === 0) {
      const tasks = [...tasksOf(second.output)];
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
