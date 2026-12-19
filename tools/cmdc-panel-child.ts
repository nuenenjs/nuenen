import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import {
  outputPathOf,
  type PanelChildResult,
  refuse,
  replyInstruction,
  shellArgRefusal,
  writeReply,
} from './panel-file.ts';

export interface CmdcOutcome {
  readonly exitCode: number;
  readonly stdout: string;
}

export type CmdcRun = (args: readonly string[], input: string) => CmdcOutcome;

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

export function runPanelChild(
  forwardedArgs: readonly string[],
  brief: string,
  workDir: string,
  runCmdc: CmdcRun,
): PanelChildResult {
  const output = outputPathOf(brief, workDir);

  if (!output.ok) {
    return output;
  }

  const { outputPath } = output;
  const grantingArg = forwardedArgs.find((arg) =>
    writeGrantingFlags.has(arg.split('=')[0] ?? arg),
  );

  if (grantingArg !== undefined) {
    return refuse(
      `The forwarded arg ${grantingArg} would grant cmdc writes or tools.`,
    );
  }

  const shellRefusal = shellArgRefusal(forwardedArgs);

  if (shellRefusal !== undefined) {
    return shellRefusal;
  }

  const { exitCode, stdout } = runCmdc(
    [...fixedArgs, ...forwardedArgs],
    `${brief}\n\n${replyInstruction(outputPath)}\n`,
  );

  if (exitCode !== 0) {
    return refuse(`cmdc exited with code ${String(exitCode)}.`);
  }

  if (stdout.trim() === '') {
    return refuse('cmdc gave an empty reply.');
  }

  return writeReply(workDir, outputPath, stdout);
}

// On Windows cmdc is cmdc.CMD, which Node.js spawns only through a shell.
export function runCmdcProcess(
  args: readonly string[],
  input: string,
  platform: NodeJS.Platform = process.platform,
): CmdcOutcome {
  const onWindows = platform === 'win32';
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
