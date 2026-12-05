# Record: the module boundary rule refusing a forbidden import

The dependency table in `tracker/composition/spec.md` lets `calculus` depend on no other package, and
`eslint.config.ts` enforces it through `@nx/enforce-module-boundaries` with the row
`{ sourceTag: 'pkg:calculus', onlyDependOnLibsWithTags: [] }`. With `calculus` the only package, no import could break
the rule; adding `check`, which depends on `calculus`, made the first refusal possible.

## The throwaway import

A file `packages/calculus/src/boundary-probe.ts`, written for this record and deleted right after the run:

```ts
import { check } from '@nuenen/check';

export const probe = check;
```

## Command

Run from the repository root on 2026-12-05, with `NX_ISOLATE_PLUGINS=false` set in the environment:

```bash
npm exec -- nx lint calculus --output-style=static
```

## Result

The lint target failed with a non-zero exit status and this error from the rule:

```text
> nx run calculus:lint
> eslint .
packages/calculus/src/boundary-probe.ts
  1:1  error  Circular dependency between "calculus" and "check" detected: calculus -> check -> calculus
Circular file chain:
- packages/calculus/src/boundary-probe.ts
- packages/check/package.json  @nx/enforce-module-boundaries
✖ 1 problem (1 error, 0 warnings)
```

The rule reports the import as a circular dependency, the check it makes before the tag constraints, because `check`
already depends on `calculus`. Either check refuses this import; the tag constraint's own message ("can only depend on
libs tagged with") would show only for a forbidden import that is not also a cycle, and no such pair of packages exists
yet. The eslint output named the file by its absolute path; it is shown here relative to the repository.

## Clean-up

The probe file was deleted after the run and is not in the tree.
