// Checks the committed mod-types snapshot, `.claude/mods/types-snapshot/`, which `typecheck` reads. The first line of
// its `claude-code/index.d.ts`, `// Written by Claude Code <version>.`, is the one place the CLI version is written;
// the check workflow installs that version. Each mod's engine-written `.claude-plugin/types/` (git-ignored, written
// by Claude Code's mod engine when a session loads the mod) is compared with the snapshot unless its own
// `claude-code/index.d.ts` names another version: such a folder (an older session still running) is skipped with a
// printed line. A folder whose `claude-code/index.d.ts` is missing or has no well-formed version line is compared, so
// it fails as missing or different. Engine files the snapshot leaves out (the session's MCP tools) do not count.
//
// Usage: node tools/mod-types-hash.ts [--version]

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, join, relative, resolve, sep } from 'node:path';

const modsDir = resolve(import.meta.dirname, '..', '.claude', 'mods');
const versionFile = join('claude-code', 'index.d.ts');

function filesBelow(dir: string): readonly string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);

    if (entry.isDirectory()) {
      return filesBelow(path);
    }

    if (entry.isFile()) {
      return [path];
    }

    return [];
  });
}

function repoPath(dir: string, path: string): string {
  return `.claude/mods/${relative(dir, path).split(sep).join('/')}`;
}

function versionIn(file: string): string | undefined {
  if (!existsSync(file)) {
    return undefined;
  }

  const firstLine = readFileSync(file, 'utf8').split(/\r?\n/, 1)[0];

  return /^\/\/ Written by Claude Code (\d+\.\d+\.\d+)\.$/.exec(
    firstLine ?? '',
  )?.[1];
}

export function snapshotVersion(dir: string = modsDir): string {
  const file = join(dir, 'types-snapshot', versionFile);
  const version = versionIn(file);

  if (version === undefined) {
    throw new Error(
      `${repoPath(dir, file)} has no version line: "// Written by Claude Code <version>."`,
    );
  }

  return version;
}

export function checkModTypes(dir: string = modsDir): readonly string[] {
  const version = snapshotVersion(dir);
  const snapshot = join(dir, 'types-snapshot');
  const files = filesBelow(snapshot);
  const engineFolders = readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => join(dir, entry.name, '.claude-plugin', 'types'))
    .filter((folder) => existsSync(folder));
  const notes: string[] = [];

  for (const folder of engineFolders) {
    const engineVersion = versionIn(join(folder, versionFile));

    if (engineVersion !== undefined && engineVersion !== version) {
      notes.push(
        `skipped ${repoPath(dir, folder)}: written by Claude Code ${engineVersion}, the snapshot by ${version}`,
      );
      continue;
    }

    for (const file of files) {
      const engineFile = join(folder, relative(snapshot, file));

      if (!existsSync(engineFile)) {
        throw new Error(
          `${repoPath(dir, engineFile)} is missing: ${repoPath(dir, file)} has it`,
        );
      }

      if (!readFileSync(engineFile).equals(readFileSync(file))) {
        throw new Error(
          `${repoPath(dir, engineFile)} differs from ${repoPath(dir, file)}`,
        );
      }
    }
  }

  return notes;
}

if (
  process.argv[1] !== undefined &&
  basename(process.argv[1]) === 'mod-types-hash.ts'
) {
  const argument = process.argv[2];

  if (argument === '--version') {
    console.log(snapshotVersion());
  } else if (argument !== undefined) {
    console.error(
      `unknown argument: ${argument}; usage: node tools/mod-types-hash.ts [--version]`,
    );
    process.exitCode = 1;
  } else {
    for (const note of checkModTypes()) {
      console.log(note);
    }
  }
}
