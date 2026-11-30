// Prints one hash of the committed mod-types snapshot, `.claude/mods/types-snapshot/`, which `typecheck` reads,
// for the typecheck and lint targets' runtime input. Fails when a mod's engine-written `.claude-plugin/types/`
// (git-ignored, written by Claude Code's mod engine when a session loads the mod) holds a snapshot file with other
// content: the local CLI moved on, so the snapshot and the CI pin of the CLI move together in one commit.
// Engine files the snapshot leaves out (the session's MCP tools) do not count.
//
// Usage: node tools/mod-types-hash.ts

import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, join, relative, resolve, sep } from 'node:path';

const modsDir = resolve(import.meta.dirname, '..', '.claude', 'mods');

function filesBelow(dir: string): readonly string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);

    return entry.isDirectory()
      ? filesBelow(path)
      : entry.isFile()
        ? [path]
        : [];
  });
}

export function modTypesHash(dir: string = modsDir): string {
  const snapshot = join(dir, 'types-snapshot');
  const files = [...filesBelow(snapshot)].sort();
  const engineFolders = readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => join(dir, entry.name, '.claude-plugin', 'types'))
    .filter((folder) => existsSync(folder));

  engineFolders.forEach((folder) => {
    files.forEach((file) => {
      const engineFile = join(folder, relative(snapshot, file));

      if (
        !existsSync(engineFile) ||
        !readFileSync(engineFile).equals(readFileSync(file))
      ) {
        throw new Error(
          `${relative(dir, engineFile).split(sep).join('/')} differs from the snapshot in ${relative(dir, snapshot)}`,
        );
      }
    });
  });

  const hash = createHash('sha256');

  for (const file of files) {
    hash.update(relative(dir, file).split(sep).join('/'));
    hash.update('\u0000');
    hash.update(readFileSync(file));
    hash.update('\u0000');
  }

  return hash.digest('hex');
}

if (
  process.argv[1] !== undefined &&
  basename(process.argv[1]) === 'mod-types-hash.ts'
) {
  console.log(modTypesHash());
}
