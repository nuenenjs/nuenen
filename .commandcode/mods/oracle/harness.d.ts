// The subset of `@commandcode/harness` this mod uses. The package ships inside the Command Code CLI bundle
// rather than in this workspace's node_modules, so the editor and `tsc` need a local declaration to check the
// mod. Keep it in step with the hooks this mod registers: a field added here that the host never passes would
// typecheck a bug. Reference: the mod-builder skill's reference/api.md and reference/hooks-and-events.md.

declare module '@commandcode/harness' {
  export interface ModToolResult {
    readonly ok: boolean;
    readonly content?: readonly {
      readonly type: string;
      readonly text: string;
    }[];
    readonly error?: string;
  }

  export interface ModAgentState {
    readonly sessionId: string;
  }

  export interface ModContext {
    readonly emit: (event: unknown) => void;
    readonly signal?: AbortSignal;
    readonly cwd: string;
  }

  export interface BeforeToolCallArgs {
    readonly toolCallId: string;
    readonly toolName: string;
    readonly input: Readonly<Record<string, unknown>>;
    readonly state: ModAgentState;
  }

  export interface BeforeToolCallResult {
    readonly block?: boolean;
    readonly input?: Readonly<Record<string, unknown>>;
    readonly additionalContext?: string;
    readonly terminate?: boolean;
    readonly result?: unknown;
  }

  export interface AfterToolCallArgs {
    readonly toolCallId: string;
    readonly toolName: string;
    readonly input: Readonly<Record<string, unknown>>;
    readonly result: unknown;
    readonly isError: boolean;
    readonly state: ModAgentState;
  }

  export interface AfterToolCallResult {
    readonly content?: unknown;
    readonly isError?: boolean;
    readonly additionalContext?: string;
    readonly terminate?: boolean;
    readonly modState?: Readonly<Record<string, unknown>>;
  }

  export interface ModHooks {
    readonly beforeToolCall?: (
      args: BeforeToolCallArgs,
      ctx?: ModContext,
    ) =>
      | BeforeToolCallResult
      | undefined
      | Promise<BeforeToolCallResult | undefined>;
    readonly afterToolCall?: (
      args: AfterToolCallArgs,
      ctx?: ModContext,
    ) =>
      | AfterToolCallResult
      | undefined
      | Promise<AfterToolCallResult | undefined>;
  }

  export interface Disposable {
    dispose(): void;
  }

  export interface ModUi {
    notify(message: string): void;
  }

  export interface ModApi {
    readonly name: string;
    readonly cwd: string;
    readonly ui: ModUi;
    hooks(hooks: ModHooks): Disposable;
    addCommand(command: {
      readonly name: string;
      readonly description?: string;
      readonly argumentHint?: string;
      readonly handler: (context: {
        readonly args: readonly string[];
        readonly cwd: string;
      }) => { readonly message?: string; readonly prompt?: string } | undefined;
    }): Disposable;
  }
}
