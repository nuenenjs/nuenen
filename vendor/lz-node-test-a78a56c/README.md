# `@layzee/stryker-node-test-runner` at lz-node-test `a78a56c`

The StrykerJS test runner for `node:test` that `tooling`'s `mutate` target uses. Its source repository,
[LayZeeDK/lz-node-test](https://github.com/LayZeeDK/lz-node-test), marks the package private and does not publish it,
so this workspace pins a tarball packed at one commit. The root `package.json` depends on it through a `file:` path,
and `package-lock.json` records its `resolved` path and sha512 `integrity`.

## Recipe

1. Clone `https://github.com/LayZeeDK/lz-node-test` and check out `a78a56c`.
2. Run `npm ci` in the clone.
3. Run `npm exec -- nx build stryker-node-test-runner`.
4. In `packages/stryker-node-test-runner`, run `npm pack` and copy `layzee-stryker-node-test-runner-0.0.0.tgz` here.

The tarball here was packed on 2026-11-30 from a clean clone at `a78a56c` with Node.js 26.13.1. Its `dist/` was also
rebuilt with `tsc --build tsconfig.lib.json --force` and compared file by file with the Nx build: all 36 `.js` and
`.d.ts` files were identical.

## Re-pinning

Pack the new commit the same way into a folder named `lz-node-test-<commit>`, point the `file:` path at it, run
`npm install`, and delete the old folder in the same commit.
