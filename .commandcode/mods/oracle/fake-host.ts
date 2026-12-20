// A stand-in Command Code host for the mod's tests: it runs the real factory and calls the hooks it registers.
// A hook that is registered but never decides is the failure this catches.

import assert from 'node:assert/strict';
import type {
  AfterToolCallResult,
  BeforeToolCallResult,
  ModApi,
  ModHooks,
} from '@commandcode/harness';

// The test file passes the project directory the host reports as its cwd.
export function fakeHost(projectDir: string) {
  let before: ModHooks['beforeToolCall'];
  let after: ModHooks['afterToolCall'];
  const commands: string[] = [];

  const cmd: ModApi = {
    name: 'oracle',
    cwd: projectDir,
    ui: { notify: () => undefined },
    hooks: (hooks) => {
      before = hooks.beforeToolCall;
      after = hooks.afterToolCall;

      return { dispose: () => undefined };
    },
    addCommand: ({ name }) => {
      commands.push(name);

      return { dispose: () => undefined };
    },
  };

  return {
    factory: (mod: (api: ModApi) => void) => {
      mod(cmd);
    },
    beforeToolCall: (
      toolName: string,
      input: Readonly<Record<string, unknown>>,
      sessionId?: string,
      // The session's working directory, as the host reports it in the hook's context.
      cwd?: string,
    ):
      | BeforeToolCallResult
      | undefined
      | Promise<BeforeToolCallResult | undefined> => {
      assert.ok(before, 'beforeToolCall was not registered');

      return before(
        {
          toolCallId: 'call-1',
          toolName,
          input,
          state: { sessionId: sessionId ?? 'main' },
        },
        cwd === undefined ? undefined : { emit: () => undefined, cwd },
      );
    },
    afterToolCall: (
      toolName: string,
      input: Readonly<Record<string, unknown>>,
      result: unknown,
      sessionId?: string,
    ):
      | AfterToolCallResult
      | undefined
      | Promise<AfterToolCallResult | undefined> => {
      assert.ok(after, 'afterToolCall was not registered');

      return after({
        toolCallId: 'call-1',
        toolName,
        input,
        result,
        isError: false,
        state: { sessionId: sessionId ?? 'main' },
      });
    },
    commands,
  };
}
