import assert from 'node:assert/strict';
import { test } from 'node:test';
import { replayProblems, type Pass } from './check-replay.ts';

// The `Run the check targets` step of `Check tooling` in check run 50471036661, the first pass on a fresh runner,
// trimmed to the task headers, the left-out lines and Nx's summary. `gh run view --log` prints each escape byte as
// `^[`; it is written back as the escape byte here.
const ciFirstPass = [
  '\u001b[7m\u001b[1m\u001b[36m NX \u001b[39m\u001b[22m\u001b[27m  \u001b[36mRunning targets \u001b[1mtypecheck\u001b[22m, \u001b[1mlint\u001b[22m, \u001b[1mtest\u001b[22m, \u001b[1mtest-mods\u001b[22m, \u001b[1moverlap\u001b[22m, \u001b[1mpublic-paths\u001b[22m for project tooling:\u001b[39m',
  '##[group]✅ \u001b[2m> \u001b[22m\u001b[2mnx run\u001b[22m tooling:test:ci',
  '\u001b[2m> \u001b[22mecho tooling:test left out under the ci configuration: its tests read the git-ignored sealed store, which no CI checkout holds',
  'tooling:test left out under the ci configuration: its tests read the git-ignored sealed store, which no CI checkout holds',
  '##[group]✅ \u001b[2m> \u001b[22m\u001b[2mnx run\u001b[22m tooling:typecheck',
  '##[group]✅ \u001b[2m> \u001b[22m\u001b[2mnx run\u001b[22m tooling:overlap:ci',
  '\u001b[2m> \u001b[22mecho tooling:overlap left out under the ci configuration: it compares text with the git-ignored sealed store, which no CI checkout holds',
  'tooling:overlap left out under the ci configuration: it compares text with the git-ignored sealed store, which no CI checkout holds',
  '##[group]✅ \u001b[2m> \u001b[22m\u001b[2mnx run\u001b[22m tooling:public-paths',
  '##[group]✅ \u001b[2m> \u001b[22m\u001b[2mnx run\u001b[22m tooling:test-mods',
  '##[group]✅ \u001b[2m> \u001b[22m\u001b[2mnx run\u001b[22m tooling:lint',
  '\u001b[7m\u001b[1m\u001b[32m NX \u001b[39m\u001b[22m\u001b[27m  \u001b[32mSuccessfully ran targets \u001b[1mtypecheck\u001b[22m, \u001b[1mlint\u001b[22m, \u001b[1mtest\u001b[22m, \u001b[1mtest-mods\u001b[22m, \u001b[1moverlap\u001b[22m, \u001b[1mpublic-paths\u001b[22m for project tooling\u001b[39m',
  '  Cache:             0/6 hit (0%)',
].join('\n');

// A second local pass of `npm run check:targets -- -c ci --projects=tooling --output-style=static` with no change,
// trimmed the same way.
const localSecondPass = [
  '\u001b[7m\u001b[1m\u001b[36m NX \u001b[39m\u001b[22m\u001b[27m  \u001b[36mRunning targets \u001b[1mtypecheck\u001b[22m, \u001b[1mlint\u001b[22m, \u001b[1mtest\u001b[22m, \u001b[1mtest-mods\u001b[22m, \u001b[1moverlap\u001b[22m, \u001b[1mpublic-paths\u001b[22m for project tooling:\u001b[39m',
  '\u001b[2m> \u001b[22m\u001b[2mnx run\u001b[22m tooling:lint  \u001b[2m[existing outputs match the cache, left as is]\u001b[22m',
  '\u001b[2m> \u001b[22m\u001b[2mnx run\u001b[22m tooling:test-mods  \u001b[2m[existing outputs match the cache, left as is]\u001b[22m',
  '\u001b[2m> \u001b[22m\u001b[2mnx run\u001b[22m tooling:typecheck  \u001b[2m[existing outputs match the cache, left as is]\u001b[22m',
  '\u001b[2m> \u001b[22m\u001b[2mnx run\u001b[22m tooling:public-paths  \u001b[2m[existing outputs match the cache, left as is]\u001b[22m',
  '\u001b[2m> \u001b[22m\u001b[2mnx run\u001b[22m tooling:overlap:ci',
  '\u001b[2m> \u001b[22mecho tooling:overlap left out under the ci configuration: it compares text with the git-ignored sealed store, which no CI checkout holds',
  'tooling:overlap left out under the ci configuration: it compares text with the git-ignored sealed store, which no CI checkout holds',
  '\u001b[2m> \u001b[22m\u001b[2mnx run\u001b[22m tooling:test:ci',
  '\u001b[2m> \u001b[22mecho tooling:test left out under the ci configuration: its tests read the git-ignored sealed store, which no CI checkout holds',
  'tooling:test left out under the ci configuration: its tests read the git-ignored sealed store, which no CI checkout holds',
  '\u001b[7m\u001b[1m\u001b[32m NX \u001b[39m\u001b[22m\u001b[27m  \u001b[32mSuccessfully ran targets \u001b[1mtypecheck\u001b[22m, \u001b[1mlint\u001b[22m, \u001b[1mtest\u001b[22m, \u001b[1mtest-mods\u001b[22m, \u001b[1moverlap\u001b[22m, \u001b[1mpublic-paths\u001b[22m for project tooling\u001b[39m',
  '\u001b[2mNx read the output from the cache instead of running the command for 4 out of 6 tasks.\u001b[22m',
  '  Cache:             4/6 hit (67%)',
].join('\n');

const uncached = ['tooling:test', 'tooling:overlap'];

const passed = (output: string): Pass => ({ status: 0, output });

test('a second pass that exits 0, replays every cached target and runs the uncached ones again is accepted', () => {
  assert.deepEqual(
    replayProblems(passed(ciFirstPass), passed(localSecondPass), uncached),
    [],
  );
});

test('a pass that exits non-zero is rejected', () => {
  assert.deepEqual(
    replayProblems(
      passed(ciFirstPass),
      { status: 1, output: localSecondPass },
      uncached,
    ),
    ['The second pass exited 1.'],
  );
});

test('a second pass in which a cached target ran again is rejected', () => {
  const lintRanAgain = localSecondPass.replace(
    'tooling:lint  \u001b[2m[existing outputs match the cache, left as is]\u001b[22m',
    'tooling:lint',
  );

  assert.deepEqual(
    replayProblems(passed(ciFirstPass), passed(lintRanAgain), uncached),
    ['The cached task tooling:lint ran again in the second pass.'],
  );
});

test('a second pass in which an uncached target replayed is rejected', () => {
  const testReplayed = localSecondPass.replace(
    'tooling:test:ci',
    'tooling:test:ci  \u001b[2m[local cache]\u001b[22m',
  );

  assert.deepEqual(
    replayProblems(passed(ciFirstPass), passed(testReplayed), uncached),
    [
      'The uncached task tooling:test:ci replayed in the second pass instead of running again.',
    ],
  );
});

test('a second pass whose task list differs from the first is rejected', () => {
  const overlapMissing = localSecondPass.replace(
    '\u001b[2mnx run\u001b[22m tooling:overlap:ci',
    '',
  );

  assert.deepEqual(
    replayProblems(passed(ciFirstPass), passed(overlapMissing), uncached),
    ['The task tooling:overlap:ci ran in one pass only.'],
  );
});

// One pass of `npm exec -- nx run-many -t test overlap -p tooling` in the primary checkout, which holds the store,
// trimmed to the task headers, the overlap tool's verdict and Nx's summary; both passes printed the same lines.
const storePass = [
  '\u001b[7m\u001b[1m\u001b[36m NX \u001b[39m\u001b[22m\u001b[27m  \u001b[36mRunning targets \u001b[1mtest\u001b[22m, \u001b[1moverlap\u001b[22m for project tooling:\u001b[39m',
  '\u001b[2m> \u001b[22m\u001b[2mnx run\u001b[22m tooling:overlap',
  '[OK] no run of 8+ words shared with the store',
  '\u001b[2m> \u001b[22m\u001b[2mnx run\u001b[22m tooling:test',
  '\u001b[34mℹ fail 0\u001b[39m',
  '\u001b[7m\u001b[1m\u001b[32m NX \u001b[39m\u001b[22m\u001b[27m  \u001b[32mSuccessfully ran targets \u001b[1mtest\u001b[22m, \u001b[1moverlap\u001b[22m for project tooling\u001b[39m',
  '  Cache:             0/2 hit (0%)',
].join('\n');

test('two store passes that run tooling:test and tooling:overlap both times are accepted', () => {
  assert.deepEqual(
    replayProblems(passed(storePass), passed(storePass), uncached),
    [],
  );
});

// The same store pass without `--output-style=static`: outside a terminal Nx prints no task header.
const storePassWithoutHeaders = [
  '\u001b[7m\u001b[1m\u001b[32m NX \u001b[39m\u001b[22m\u001b[27m  \u001b[32m2 tasks: 2 succeeded\u001b[39m',
  '\u001b[2mRe-run with --output-style=static to inline logs.\u001b[22m',
  '  Cache:             0/2 hit (0%)',
].join('\n');

test('passes that print no task header are rejected', () => {
  assert.deepEqual(
    replayProblems(
      passed(storePassWithoutHeaders),
      passed(storePassWithoutHeaders),
      uncached,
    ),
    ['Neither pass printed a task.'],
  );
});
