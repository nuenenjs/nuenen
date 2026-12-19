import type { State } from '@nuenen/calculus';
import type { Context, Model } from 'z3-solver';

export type SolverAnswer =
  | { readonly status: 'unsat' }
  | { readonly status: 'sat'; readonly model: State }
  | { readonly status: 'unknown'; readonly reason: string };

export type Z3Adapter = {
  readonly decide: (smtLib: string, budgetMs: number) => Promise<SolverAnswer>;
  readonly dispose: () => Promise<void>;
};

type Z3 = {
  readonly context: Context;
  readonly killThreads: () => Promise<void>;
};

async function loadZ3(): Promise<Z3> {
  const { init, killThreads } = await import('z3-solver');
  const api = await init();

  return {
    // Stryker disable next-line StringLiteral: z3-solver keeps the context's name as a label, and the adapter never reads it
    context: api.Context('main'),
    killThreads: () => killThreads(api.em),
  };
}

function readModel(context: Context, model: Model): State {
  return Object.fromEntries(
    model.decls().map((declaration) => {
      const value = model.get(declaration);

      return [
        String(declaration.name()),
        context.isIntVal(value) ? value.value() : context.isTrue(value),
      ];
    }),
  );
}

export function createZ3Adapter(): Z3Adapter {
  let z3: Promise<Z3> | undefined;
  // z3 work after its threads were stopped mid-check can block the process for good, so the adapter stays stopped.
  let stoppedByWatchdog = false;

  async function decideNow(
    smtLib: string,
    budgetMs: number,
  ): Promise<SolverAnswer> {
    if (stoppedByWatchdog) {
      return { status: 'unknown', reason: 'watchdog' };
    }

    z3 ??= loadZ3();
    const { context } = await z3;
    const solver = new context.Solver();
    solver.set('timeout', budgetMs);
    solver.fromString(smtLib);
    const status = await withWatchdog(solver.check(), budgetMs);

    if (status === 'watchdog') {
      stoppedByWatchdog = true;
      await stop();

      return { status: 'unknown', reason: 'watchdog' };
    }

    if (status === 'unsat') {
      return { status };
    }

    if (status === 'unknown') {
      return { status, reason: solver.reasonUnknown() };
    }

    return { status: 'sat', model: readModel(context, solver.model()) };
  }

  async function stop(): Promise<void> {
    const running = z3;
    z3 = undefined;

    if (running !== undefined) {
      await (await running).killThreads();
    }
  }

  let settled: Promise<unknown> = Promise.resolve();

  return {
    decide: (smtLib, budgetMs) => {
      const answer = settled.then(() => decideNow(smtLib, budgetMs));
      settled = answer.catch(() => undefined);

      return answer;
    },
    dispose: stop,
  };
}

// z3 reports its own timeout a few tens of milliseconds late; past this margin it is taken to be stuck.
const watchdogMarginMs = 1000;

async function withWatchdog<T>(
  check: Promise<T>,
  budgetMs: number,
): Promise<T | 'watchdog'> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const expired = new Promise<'watchdog'>((resolve) => {
    timer = setTimeout(() => {
      resolve('watchdog');
    }, budgetMs + watchdogMarginMs);
  });

  try {
    return await Promise.race([check, expired]);
  } finally {
    clearTimeout(timer);
  }
}
