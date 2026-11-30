import { mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, relative, resolve } from 'node:path';

export interface Refusal {
  readonly ok: false;
  readonly reason: string;
}

export type PanelChildResult = { readonly ok: true } | Refusal;

export type OutputPathResult =
  | { readonly ok: true; readonly outputPath: string }
  | Refusal;

// On Windows the runner starts through cmd.exe, which would interpret these.
const cmdMetacharacters = /[&|<>^%"]/;

export function outputPathOf(brief: string, workDir: string): OutputPathResult {
  const outputLines = [
    ...brief.matchAll(/^Write exactly this output file: (.+?)\r?$/gm),
  ];
  const outputPath = outputLines.length === 1 ? outputLines[0]?.[1] : undefined;

  if (outputPath === undefined) {
    return refuse(
      `The brief must hold exactly one line "Write exactly this output file: <path>"; it holds ${String(outputLines.length)}.`,
    );
  }

  if (!isInside(workDir, outputPath)) {
    return refuse(
      `The output file ${outputPath} is not inside the working directory.`,
    );
  }

  return { ok: true, outputPath };
}

export function shellArgRefusal(
  forwardedArgs: readonly string[],
): Refusal | undefined {
  const shellArg = forwardedArgs.find((arg) => cmdMetacharacters.test(arg));

  return shellArg === undefined
    ? undefined
    : refuse(
        `The forwarded arg ${shellArg} holds a character cmd.exe would interpret.`,
      );
}

export function replyInstruction(outputPath: string): string {
  return `You have no write access: do not write any file and do not run any command. Reply with the complete content of ${outputPath} and nothing else; your reply is written to that file for you.`;
}

export function writeReply(
  workDir: string,
  outputPath: string,
  reply: string,
): PanelChildResult {
  try {
    writeWhole(resolve(workDir, outputPath), withoutFence(reply));
  } catch (error) {
    return refuse(
      `Writing ${outputPath} failed: ${error instanceof Error ? error.message : String(error)}`,
    );
  }

  return { ok: true };
}

export function refuse(reason: string): Refusal {
  return { ok: false, reason };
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

function isInside(dir: string, path: string): boolean {
  const fromDir = relative(dir, resolve(dir, path));

  return fromDir !== '' && !fromDir.startsWith('..') && !isAbsolute(fromDir);
}
