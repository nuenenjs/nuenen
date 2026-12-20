import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  outputPathOf,
  type PanelChildResult,
  refuse,
  replyInstruction,
  shellArgRefusal,
  writeReply,
} from './panel-file.ts';

export interface OpencodeOutcome {
  readonly exitCode: number;
  readonly stdout: string;
}

export type OpencodeRun = (
  args: readonly string[],
  input: string,
  env: Readonly<Record<string, string>>,
) => OpencodeOutcome;

const fixedArgs: readonly string[] = [
  'run',
  '--standalone',
  '--format',
  'json',
];

// OpenCode applies the last matching rule; a read inside the working directory is matched by its relative path. Glob and
// grep rules match the search pattern, not the path, so the child refuses a working directory that holds the store.
const readOnlyConfig =
  '{"$schema":"https://opencode.ai/config.json","permissions":[{"action":"*","resource":"*","effect":"deny"},{"action":"read","resource":"*","effect":"allow"},{"action":"read","resource":".oracle","effect":"deny"},{"action":"read","resource":".oracle/*","effect":"deny"},{"action":"glob","resource":"*","effect":"allow"},{"action":"grep","resource":"*","effect":"allow"},{"action":"external_directory","resource":"*","effect":"deny"}]}';

const storeFolder = '.oracle';

// The panel forwards only its model and effort slots; any other flag, a new one of the CLI included, is refused.
const listedFlags: ReadonlySet<string> = new Set([
  '-m',
  '--model',
  '--variant',
]);

function unlistedArg(args: readonly string[]): string | undefined {
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index] ?? '';
    const [flag = '', ...inline] = arg.split('=');

    if (!listedFlags.has(flag)) {
      return arg;
    }

    if (inline.length === 0) {
      const value = args[index + 1];

      if (value === undefined || value.startsWith('-')) {
        return arg;
      }

      index += 1;
    }
  }

  return undefined;
}

export function runPanelChild(
  forwardedArgs: readonly string[],
  brief: string,
  workDir: string,
  runOpencode: OpencodeRun,
): PanelChildResult {
  const output = outputPathOf(brief, workDir);

  if (!output.ok) {
    return output;
  }

  const refusedArg = unlistedArg(forwardedArgs);

  if (refusedArg !== undefined) {
    return refuse(
      `The forwarded arg ${refusedArg} is not a listed flag with its value (${[...listedFlags].join(', ')}).`,
    );
  }

  if (existsSync(join(workDir, storeFolder))) {
    return refuse(
      `The working directory holds the store folder ${storeFolder}, which the config cannot keep glob and grep out of.`,
    );
  }

  const shellRefusal = shellArgRefusal(forwardedArgs);

  if (shellRefusal !== undefined) {
    return shellRefusal;
  }

  const { exitCode, stdout } = runOpencode(
    [...fixedArgs, ...forwardedArgs],
    `${brief}\n\n${replyInstruction(output.outputPath)}\n`,
    { OPENCODE_CONFIG_CONTENT: readOnlyConfig },
  );

  if (exitCode !== 0) {
    return refuse(`opencode exited with code ${String(exitCode)}.`);
  }

  const reply = replyOf(stdout);

  if (reply === undefined || reply.trim() === '') {
    return refuse('opencode gave no text reply.');
  }

  return writeReply(workDir, output.outputPath, reply);
}

function replyOf(stdout: string): string | undefined {
  return stdout
    .split('\n')
    .map((line) => textOf(parsedOrUndefined(line)))
    .findLast((text) => text !== undefined);
}

function parsedOrUndefined(line: string): unknown {
  try {
    return JSON.parse(line);
  } catch {
    return undefined;
  }
}

function textOf(event: unknown): string | undefined {
  if (
    typeof event === 'object' &&
    event !== null &&
    'type' in event &&
    event.type === 'text' &&
    'part' in event &&
    typeof event.part === 'object' &&
    event.part !== null &&
    'text' in event.part &&
    typeof event.part.text === 'string'
  ) {
    return event.part.text;
  }

  return undefined;
}

// On Windows opencode is opencode.cmd, which Node.js spawns only through a shell.
export function runOpencodeProcess(
  args: readonly string[],
  input: string,
  env: Readonly<Record<string, string>>,
  platform: NodeJS.Platform = process.platform,
): OpencodeOutcome {
  const onWindows = platform === 'win32';
  const child = spawnSync(
    onWindows ? 'opencode.cmd' : 'opencode',
    onWindows ? args.map((arg) => `"${arg}"`) : args,
    {
      input,
      encoding: 'utf8',
      env: { ...process.env, ...env },
      shell: onWindows,
      stdio: ['pipe', 'pipe', 'inherit'],
      maxBuffer: 64 * 1024 * 1024,
    },
  );

  if (child.error !== undefined) {
    process.stderr.write(`opencode did not start: ${child.error.message}\n`);
  }

  return { exitCode: child.status ?? 1, stdout: child.stdout };
}

if (import.meta.main) {
  const result = runPanelChild(
    process.argv.slice(2),
    readFileSync(0, 'utf8'),
    process.cwd(),
    runOpencodeProcess,
  );

  if (!result.ok) {
    process.stderr.write(`opencode-panel-child: ${result.reason}\n`);
    process.exitCode = 1;
  }
}
