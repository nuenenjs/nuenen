import { spawnSync } from 'node:child_process';
import {
  mkdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, isAbsolute, relative, resolve } from 'node:path';

export interface CmdcOutcome {
  readonly exitCode: number;
  readonly stdout: string;
}

export type CmdcRun = (args: readonly string[], input: string) => CmdcOutcome;

export type PanelChildResult =
  | { readonly ok: true }
  | { readonly ok: false; readonly reason: string };

// Plan mode and no write grant keep the child read-only; the oracle mod is the firewall inside cmdc.
const fixedArgs: readonly string[] = [
  '-p',
  '--skip-onboarding',
  '--no-auto-update',
  '--max-turns',
  '40',
  '--mod',
  '.commandcode/mods/oracle',
  '--permission-mode',
  'plan',
];

const writeGrantingFlags: ReadonlySet<string> = new Set([
  '--yolo',
  '--dangerously-skip-permissions',
  '--tools-all',
  '--tools-enable',
  '--accept-edits',
  '--permission-mode',
  // It drops --mod, and with it the firewall.
  '--safe-mode',
]);

// On Windows cmdc runs through cmd.exe, which would interpret these.
const cmdMetacharacters = /[&|<>^%"]/;

export function runPanelChild(
  forwardedArgs: readonly string[],
  brief: string,
  workDir: string,
  runCmdc: CmdcRun,
): PanelChildResult {
  const outputLines = [
    ...brief.matchAll(/^Write exactly this output file: (.+?)\r?$/gm),
  ];
  const outputPath = outputLines.length === 1 ? outputLines[0]?.[1] : undefined;

  if (outputPath === undefined) {
    return fail(
      `The brief must hold exactly one line "Write exactly this output file: <path>"; it holds ${String(outputLines.length)}.`,
    );
  }

  if (!isInside(workDir, outputPath)) {
    return fail(
      `The output file ${outputPath} is not inside the working directory.`,
    );
  }

  const grantingArg = forwardedArgs.find((arg) =>
    writeGrantingFlags.has(arg.split('=')[0] ?? arg),
  );

  if (grantingArg !== undefined) {
    return fail(
      `The forwarded arg ${grantingArg} would grant cmdc writes or tools.`,
    );
  }

  const shellArg = forwardedArgs.find((arg) => cmdMetacharacters.test(arg));

  if (shellArg !== undefined) {
    return fail(
      `The forwarded arg ${shellArg} holds a character cmd.exe would interpret.`,
    );
  }

  const { exitCode, stdout } = runCmdc(
    [...fixedArgs, ...forwardedArgs],
    `${brief}\n\n${replyInstruction(outputPath)}\n`,
  );

  if (exitCode !== 0) {
    return fail(`cmdc exited with code ${String(exitCode)}.`);
  }

  if (stdout.trim() === '') {
    return fail('cmdc gave an empty reply.');
  }

  try {
    writeWhole(resolve(workDir, outputPath), withoutFence(stdout));
  } catch (error) {
    return fail(
      `Writing ${outputPath} failed: ${error instanceof Error ? error.message : String(error)}`,
    );
  }

  return { ok: true };
}

// The panel reads the file as soon as it exists, so it must never see a partial one.
function writeWhole(file: string, text: string): void {
  const tempFile = `${file}.${String(process.pid)}.tmp`;
  mkdirSync(dirname(file), { recursive: true });

  try {
    writeFileSync(tempFile, text);
    renameSync(tempFile, file);
  } finally {
    rmSync(tempFile, { force: true });
  }
}

function withoutFence(reply: string): string {
  const inner = /^\s*```[\w-]*\r?\n([\s\S]*\n)```\s*$/.exec(reply)?.[1];

  return inner !== undefined && !/^```/m.test(inner) ? inner : reply;
}

function replyInstruction(outputPath: string): string {
  return `You have no write access: do not write any file and do not run any command. Reply with the complete content of ${outputPath} and nothing else; your reply is written to that file for you.`;
}

function fail(reason: string): PanelChildResult {
  return { ok: false, reason };
}

function isInside(dir: string, path: string): boolean {
  const fromDir = relative(dir, resolve(dir, path));

  return fromDir !== '' && !fromDir.startsWith('..') && !isAbsolute(fromDir);
}

// On Windows cmdc is cmdc.CMD, which Node.js spawns only through a shell.
function runCmdcProcess(args: readonly string[], input: string): CmdcOutcome {
  const onWindows = process.platform === 'win32';
  const child = spawnSync(
    onWindows ? 'cmdc.CMD' : 'cmdc',
    onWindows ? args.map((arg) => `"${arg}"`) : args,
    {
      input,
      encoding: 'utf8',
      shell: onWindows,
      stdio: ['pipe', 'pipe', 'inherit'],
      maxBuffer: 64 * 1024 * 1024,
    },
  );

  if (child.error !== undefined) {
    process.stderr.write(`cmdc did not start: ${child.error.message}\n`);
  }

  return { exitCode: child.status ?? 1, stdout: child.stdout };
}

if (import.meta.main) {
  const result = runPanelChild(
    process.argv.slice(2),
    readFileSync(0, 'utf8'),
    process.cwd(),
    runCmdcProcess,
  );

  if (!result.ok) {
    process.stderr.write(`cmdc-panel-child: ${result.reason}\n`);
    process.exitCode = 1;
  }
}
