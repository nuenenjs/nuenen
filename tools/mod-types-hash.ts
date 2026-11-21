// Prints one hash of every mod's `.claude-plugin/types/` folder, for the typecheck target's runtime input.
// Claude Code's mod engine writes those files, git-ignored, so Nx cannot hash them; they change when the engine
// rewrites them, which `claude --version` alone does not follow (the connected MCP tools are part of them).
//
// Usage: node tools/mod-types-hash.ts        Prints `none` when no mod has types yet.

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
  const typeFolders = existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => join(dir, entry.name, '.claude-plugin', 'types'))
        .filter((folder) => existsSync(folder))
    : [];
  const files = typeFolders.flatMap(filesBelow).sort();

  if (files.length === 0) {
    return 'none';
  }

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
