import { evaluate } from '@nuenen/calculus';
import type {
  Expression,
  GuardedCommand,
  Program,
  State,
  Statement,
} from '@nuenen/calculus';

export type RunOptions = {
  readonly strategy: 'uniform' | 'many seeds' | 'adversarial' | 'exhaustive';
  readonly seed?: number;
  readonly seeds?: number;
  readonly maxSteps: number;
  readonly start?: State;
  readonly constants?: State;
};

const strategies: readonly RunOptions['strategy'][] = [
  'uniform',
  'many seeds',
  'adversarial',
  'exhaustive',
];

type Condition =
  | 'precondition'
  | 'postcondition'
  | 'assertion'
  | 'invariant'
  | 'variant';

export type FailureKind =
  | Condition
  | `undefined ${Condition | 'guard' | 'value'}`
  | 'abort'
  | 'specification statement';

export type Failure = {
  readonly kind: FailureKind;
  readonly position: string;
  readonly loopDepth: number;
  readonly callDepth: number;
  readonly message: string;
};

export type Run = {
  readonly seed?: number;
  readonly outcome: 'terminated' | 'aborted' | 'failed' | 'step limit';
  readonly final?: State;
  readonly steps: number;
  readonly failure?: Failure;
};

export type ExhaustiveSummary = {
  readonly reachedStates: number;
  readonly cycles: readonly (readonly State[])[];
  readonly aborts: readonly (readonly State[])[];
  readonly longestPath: number;
};

export type RunReport = {
  readonly bounded: true;
  readonly strategy: RunOptions['strategy'];
  readonly seeds: readonly number[];
  readonly runs: readonly Run[];
  readonly exhaustive?: ExhaustiveSummary;
};

export function run(program: Program, options: RunOptions): RunReport {
  refuseInvalidOptions(options);

  const start = startState(
    program,
    options.start ?? {},
    options.constants ?? {},
  );

  if (options.strategy === 'exhaustive') {
    const runs = everyRun(program, start, options.maxSteps);

    return {
      bounded: true,
      strategy: options.strategy,
      seeds: [],
      runs: runs.map(({ ended }) => ended),
      exhaustive: {
        reachedStates: new Set(runs.flatMap(({ path }) => path.map(stateKey)))
          .size,
        cycles: distinctPaths(runs.flatMap(({ cycles }) => cycles)),
        aborts: distinctPaths(
          runs.flatMap(({ ended, path }) =>
            ended.outcome === 'aborted' ? [path] : [],
          ),
        ),
        longestPath: runs.reduce(
          (longest, { ended }) => Math.max(longest, ended.steps),
          0,
        ),
      },
    };
  }

  if (options.strategy === 'adversarial') {
    return {
      bounded: true,
      strategy: options.strategy,
      seeds: [],
      runs: [adversarialRun(program, start, options.maxSteps)],
    };
  }

  const first = options.seed ?? 0;
  const seeds = Array.from(
    { length: options.strategy === 'many seeds' ? (options.seeds ?? 1) : 1 },
    (_, offset) => first + offset,
  );

  return {
    bounded: true,
    strategy: options.strategy,
    seeds,
    runs: seeds.map(
      (seed): Run => ({
        seed,
        ...runOnce(
          program,
          start,
          { pick: seededPick(seed) },
          options.maxSteps,
        ),
      }),
    ),
  };
}

// An unknown strategy would run as some other one, and a numeric option that is not a whole number in its range would
// remove the step bound or name no run to replay.
function refuseInvalidOptions(options: RunOptions): void {
  if (!strategies.includes(options.strategy)) {
    throw new RangeError(
      `run: strategy must be one of 'uniform', 'many seeds', 'adversarial' or 'exhaustive', not ${options.strategy}`,
    );
  }

  if (!Number.isSafeInteger(options.maxSteps) || options.maxSteps < 0) {
    throw new RangeError(
      `run: maxSteps must be a whole number of steps, 0 or more, not ${String(options.maxSteps)}`,
    );
  }

  if (options.seed !== undefined && !Number.isSafeInteger(options.seed)) {
    throw new RangeError(
      `run: seed must be a whole number, not ${String(options.seed)}`,
    );
  }

  if (
    options.seeds !== undefined &&
    (!Number.isSafeInteger(options.seeds) || options.seeds < 1)
  ) {
    throw new RangeError(
      `run: seeds must be a whole number of runs, 1 or more, not ${String(options.seeds)}`,
    );
  }
}

// The start state with every logical constant the program names: the caller's value, else the precondition's equation.
function startState(program: Program, start: State, caller: State): State {
  const names = [
    ...new Set(
      [
        program.precondition,
        program.postcondition,
        ...expressionsIn(program.body),
      ].flatMap(constantsIn),
    ),
  ];
  const equations = conjuncts(program.precondition).flatMap((part) =>
    part.kind === 'equal'
      ? [
          equationFor(part.left, part.right),
          equationFor(part.right, part.left),
        ].flat()
      : // Stryker disable next-line ArrayDeclaration: a string entry reads as a name and an expression that evaluates to nothing, so it never pins a value
        [],
  );
  let state: State = { ...start, ...caller };
  let missing = names.filter((name) => ownValue(state, name) === undefined);

  // Stryker disable next-line EqualityOperator: with no name missing the loop finds nothing and stops at once
  while (missing.length > 0) {
    const known = state;
    const found = missing.flatMap((name) =>
      equations.flatMap(([pinned, other]) => {
        const value = pinned === name ? evaluate(other, known) : undefined;

        return value === undefined ? [] : [[name, value] as const];
      }),
    );

    if (found.length === 0) {
      break;
    }

    state = { ...state, ...Object.fromEntries(found) };
    missing = names.filter((name) => ownValue(state, name) === undefined);
  }

  const [unpinned] = missing;

  if (unpinned !== undefined) {
    throw new Error(
      `run: the logical constant ${unpinned} has no equation in the precondition and no value from the caller`,
    );
  }

  return state;
}

// A state's value for a name it holds itself, so a name such as toString never reads an inherited member.
function ownValue(state: State, name: string): bigint | boolean | undefined {
  return Object.hasOwn(state, name) ? state[name] : undefined;
}

function expressionsIn(statement: Statement): readonly Expression[] {
  switch (statement.kind) {
    case 'skip':
    case 'abort': {
      return [];
    }
    case 'assign': {
      return statement.assignments.map(([, value]) => value);
    }
    case 'compose': {
      return statement.statements.flatMap(expressionsIn);
    }
    case 'alternative': {
      return statement.commands.flatMap(commandExpressions);
    }
    case 'repetition': {
      return [
        statement.invariant,
        statement.variant,
        ...statement.commands.flatMap(commandExpressions),
      ];
    }
    case 'local': {
      return [
        ...Object.values(statement.declarations).map(({ value }) => value),
        ...expressionsIn(statement.body),
      ];
    }
    case 'assertion': {
      return [statement.predicate];
    }
    case 'specification': {
      return [statement.precondition, statement.postcondition];
    }
  }
}

function commandExpressions(command: GuardedCommand): readonly Expression[] {
  return [command.guard, ...expressionsIn(command.body)];
}

function equationFor(
  side: Expression,
  other: Expression,
): readonly (readonly [string, Expression])[] {
  return side.kind === 'constant' ? [[side.name, other]] : [];
}

function conjuncts(expression: Expression): readonly Expression[] {
  return expression.kind === 'and' || expression.kind === 'cand'
    ? [...conjuncts(expression.left), ...conjuncts(expression.right)]
    : [expression];
}

function constantsIn(expression: Expression): readonly string[] {
  switch (expression.kind) {
    case 'constant': {
      return [expression.name];
    }
    case 'variable':
    case 'entry':
    case 'integer':
    case 'boolean': {
      return [];
    }
    case 'negate':
    case 'not': {
      return constantsIn(expression.operand);
    }
    case 'forall':
    case 'exists': {
      return [
        ...constantsIn(expression.range),
        ...constantsIn(expression.term),
      ];
    }
    default: {
      return [
        ...constantsIn(expression.left),
        ...constantsIn(expression.right),
      ];
    }
  }
}

type Choice = { readonly chosen: number; readonly count: number };

// Replays the choices in a script, then takes the first open command, and records every real choice it made.
function scriptedPick(script: readonly number[], record: Choice[]): Pick {
  return (count) => {
    if (count < 2) {
      return 0;
    }

    const chosen = script[record.length] ?? 0;
    record.push({ chosen, count });

    return chosen;
  };
}

// Searches the choices depth first for a run that does not terminate cleanly, trying at most maxSteps runs.
function adversarialRun(
  program: Program,
  start: State,
  maxSteps: number,
): Ended {
  let script: readonly number[] = [];
  let first: Ended | undefined;

  for (let attempt = 0; attempt < maxSteps; attempt += 1) {
    // Stryker disable next-line ArrayDeclaration: an extra first entry sits in the record and in every script built from it, so replays stay aligned
    const record: Choice[] = [];
    const ended = runOnce(
      program,
      start,
      { pick: scriptedPick(script, record) },
      maxSteps,
    );
    // Stryker disable next-line AssignmentOperator: without a first run the fallback below replays the empty script, which gives that same run
    first ??= ended;

    if (ended.outcome !== 'terminated') {
      return ended;
    }

    const next = nextScript(record);

    if (next === undefined) {
      break;
    }

    script = next;
  }

  return (
    first ?? runOnce(program, start, { pick: scriptedPick([], []) }, maxSteps)
  );
}

type Explored = {
  readonly ended: Ended;
  readonly path: readonly State[];
  readonly cycles: readonly (readonly State[])[];
};

// Runs once for every sequence of choices among true guards, depth first, keeping the states each run passed through.
// shortcut: enumerates every choice path, so a state reached by many paths is run many times; switch to a search that visits each state once when programs with many choices need it.
function everyRun(
  program: Program,
  start: State,
  maxSteps: number,
): readonly Explored[] {
  const runs: Explored[] = [];
  let script: readonly number[] | undefined = [];

  while (script !== undefined) {
    // Stryker disable next-line ArrayDeclaration: an extra first entry sits in the record and in every script built from it, so replays stay aligned
    const record: Choice[] = [];
    const path: State[] = [];
    const cycles: (readonly State[])[] = [];
    const ended = runOnce(
      program,
      start,
      {
        pick: scriptedPick(script, record),
        reach: (state) => {
          const last = path.at(-1);

          if (last === undefined || stateKey(last) !== stateKey(state)) {
            path.push(state);
          }
        },
        cycle: (states) => {
          cycles.push(states);
        },
      },
      maxSteps,
    );
    runs.push({ ended, path, cycles });
    script = nextScript(record);
  }

  return runs;
}

function distinctPaths(
  paths: readonly (readonly State[])[],
): readonly (readonly State[])[] {
  return [
    ...new Map(
      paths.map((path) => [path.map(stateKey).join(' -> '), path] as const),
    ).values(),
  ];
}

// Names a state by its sorted name=value pairs, so equal states get equal keys.
function stateKey(state: State): string {
  return Object.entries(state)
    .map(([name, value]) => `${name}=${String(value)}`)
    .toSorted()
    .join(',');
}

// The script that changes the deepest choice that has an untried command left, or none when every choice is spent.
function nextScript(record: readonly Choice[]): readonly number[] | undefined {
  const deepest = record.findLastIndex(
    ({ chosen, count }) => chosen + 1 < count,
  );
  const choice = record[deepest];

  return choice === undefined
    ? undefined
    : [
        ...record.slice(0, deepest).map(({ chosen }) => chosen),
        choice.chosen + 1,
      ];
}

function runOnce(
  program: Program,
  start: State,
  driver: Driver,
  maxSteps: number,
): Ended {
  const refused = violation(
    program.precondition,
    { final: start, steps: 0 },
    { position: 'precondition', loopDepth: 0 },
    'precondition',
  );

  if (refused !== undefined) {
    return refused;
  }

  const ended = execute(program.body, start, driver, maxSteps);
  driver.reach?.(ended.final);

  return ended.outcome === 'terminated'
    ? (violation(
        program.postcondition,
        ended,
        { position: 'postcondition', loopDepth: 0 },
        'postcondition',
      ) ?? ended)
    : ended;
}

// Where a run stands: the state it is in, which becomes its final state when it ends there, and its steps so far.
type Reached = { readonly final: State; readonly steps: number };

type Ended = Omit<Run, 'seed' | 'final'> & Reached;

type Pick = (count: number) => number;

// How a run takes its choices, and who hears of every state it reaches and of a loop that returns to a state.
type Driver = {
  readonly pick: Pick;
  readonly reach?: (state: State) => void;
  readonly cycle?: (states: readonly State[]) => void;
};

// mulberry32: a 32-bit generator whose sequence depends only on the seed, so a seed replays on every platform.
function seededPick(seed: number): Pick {
  let current = seed >>> 0;

  return (count) => {
    current = (current + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(current ^ (current >>> 15), current | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    const unit = ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;

    return Math.floor(unit * count);
  };
}

// Where a statement sits: its path from the program's body and how many repetitions enclose it.
type Place = { readonly position: string; readonly loopDepth: number };

function within(place: Place, path: string, loops = 0): Place {
  return {
    position: `${place.position}${path}`,
    loopDepth: place.loopDepth + loops,
  };
}

function execute(
  statement: Statement,
  state: State,
  driver: Driver,
  budget: number,
  place: Place = { position: 'body', loopDepth: 0 },
): Ended {
  driver.reach?.(state);

  if (statement.kind === 'compose') {
    return statement.statements.reduce<Ended>(
      (sofar, next, index) => {
        if (sofar.outcome !== 'terminated') {
          return sofar;
        }

        const ended = execute(
          next,
          sofar.final,
          driver,
          budget - sofar.steps,
          within(place, `.statements[${String(index)}]`),
        );

        return { ...ended, steps: sofar.steps + ended.steps };
      },
      { outcome: 'terminated', final: state, steps: 0 },
    );
  }

  if (statement.kind === 'assign') {
    const assigned = evaluateEach(statement.assignments, state);

    if (!assigned.defined) {
      return undefinedValue({ final: state, steps: 1 }, place, assigned.name);
    }

    return {
      outcome: 'terminated',
      final: { ...state, ...assigned.values },
      steps: 1,
    };
  }

  if (statement.kind === 'local') {
    const declared = evaluateEach(
      Object.entries(statement.declarations).map(
        ([name, { value }]) => [name, value] as const,
      ),
      state,
    );

    if (!declared.defined) {
      return undefinedValue({ final: state, steps: 1 }, place, declared.name);
    }

    const ended = execute(
      statement.body,
      { ...state, ...declared.values },
      driver,
      budget,
      within(place, '.body'),
    );
    const outer = Object.entries(ended.final).flatMap(([name, value]) => {
      if (!Object.hasOwn(statement.declarations, name)) {
        return [[name, value] as const];
      }

      const shadowed = ownValue(state, name);

      return shadowed === undefined ? [] : [[name, shadowed] as const];
    });

    return { ...ended, final: Object.fromEntries(outer) };
  }

  if (statement.kind === 'skip') {
    return { outcome: 'terminated', final: state, steps: 1 };
  }

  if (statement.kind === 'abort') {
    return stop(
      'aborted',
      { final: state, steps: 1 },
      place,
      'abort',
      'abort was executed',
    );
  }

  if (statement.kind === 'assertion') {
    return (
      violation(
        statement.predicate,
        { final: state, steps: 1 },
        place,
        'assertion',
      ) ?? {
        outcome: 'terminated',
        final: state,
        steps: 1,
      }
    );
  }

  if (statement.kind === 'repetition') {
    const loop = within(place, '', 1);
    let current: Ended = { outcome: 'terminated', final: state, steps: 0 };
    // Stryker disable next-line ArrayDeclaration: an extra first entry never matches a state and only shifts the index the cycle is sliced from
    const tops: State[] = [];

    while (current.outcome === 'terminated') {
      const broken = violation(statement.invariant, current, loop, 'invariant');

      if (broken !== undefined) {
        return broken;
      }

      tops.push(current.final);

      const open = openCommands(statement.commands, current.final);

      if (open === undefined) {
        return undefinedGuard(current, loop);
      }

      if (open.length === 0) {
        break;
      }

      // Checked before the pick, so a cut choice point records no choice and the exhaustive search does not repeat it.
      if (current.steps >= budget) {
        return { ...current, outcome: 'step limit' };
      }

      const chosen = pickOpen(open, driver.pick);
      const before = evaluate(statement.variant, current.final);

      if (typeof before !== 'bigint') {
        return undefinedVariant(current, loop);
      }

      if (before < 0n) {
        return stop(
          'failed',
          current,
          loop,
          'variant',
          `the variant is negative while a guard holds: ${String(before)}`,
        );
      }

      const ended = execute(
        chosen.body,
        current.final,
        driver,
        budget - current.steps,
        within(loop, commandPath(statement.commands, chosen)),
      );
      current = { ...ended, steps: current.steps + ended.steps };

      if (current.outcome !== 'terminated') {
        break;
      }

      const after = evaluate(statement.variant, current.final);

      if (typeof after !== 'bigint') {
        return undefinedVariant(current, loop);
      }

      if (after >= before) {
        const repeated = tops.findIndex(
          (top) => stateKey(top) === stateKey(current.final),
        );

        if (repeated !== -1) {
          driver.cycle?.(tops.slice(repeated));
        }

        return stop(
          'failed',
          current,
          loop,
          'variant',
          `the step did not lower the variant: ${String(before)} before, ${String(after)} after`,
        );
      }
    }

    return current;
  }

  if (statement.kind === 'alternative') {
    const open = openCommands(statement.commands, state);

    if (open === undefined) {
      return undefinedGuard({ final: state, steps: 1 }, place);
    }

    if (open.length === 0) {
      return stop(
        'aborted',
        { final: state, steps: 1 },
        place,
        'abort',
        'no guard of the alternative holds',
      );
    }

    const chosen = pickOpen(open, driver.pick);

    return execute(
      chosen.body,
      state,
      driver,
      budget,
      within(place, commandPath(statement.commands, chosen)),
    );
  }

  return stop(
    'failed',
    { final: state, steps: 1 },
    place,
    'specification statement',
    'a specification statement cannot be run; refine it into code first',
  );
}

function openCommands(
  commands: readonly GuardedCommand[],
  state: State,
): readonly GuardedCommand[] | undefined {
  const values = commands.map((command) => evaluate(command.guard, state));

  return values.every((value) => typeof value === 'boolean')
    ? commands.filter((_, index) => values[index] === true)
    : undefined;
}

// Every pick returns an index below the count it is given, so one outside the open commands is a defect, never an end.
function pickOpen(open: readonly GuardedCommand[], pick: Pick): GuardedCommand {
  const index = pick(open.length);
  const chosen = open[index];

  if (chosen === undefined) {
    throw new Error(
      `run: a pick chose command ${String(index)} of ${String(open.length)} open commands`,
    );
  }

  return chosen;
}

// A condition fails when it is false and fails with a kind of its own when it is not defined.
function violation(
  condition: Expression,
  reached: Reached,
  place: Place,
  kind: Condition,
): Ended | undefined {
  const value = evaluate(condition, reached.final);

  if (value === true) {
    return undefined;
  }

  return typeof value === 'boolean'
    ? stop('failed', reached, place, kind, `the ${kind} is false`)
    : stop(
        'failed',
        reached,
        place,
        `undefined ${kind}`,
        `the ${kind} is not defined in this state`,
      );
}

type Evaluated =
  | { readonly defined: true; readonly values: State }
  | { readonly defined: false; readonly name: string };

// The values of named expressions in a state, or the first name whose value is not defined there.
function evaluateEach(
  named: readonly (readonly [string, Expression])[],
  state: State,
): Evaluated {
  const values = named.map(
    ([name, expression]) => [name, evaluate(expression, state)] as const,
  );
  const missing = values.find(([, value]) => value === undefined);

  return missing === undefined
    ? {
        defined: true,
        values: Object.fromEntries(
          values.flatMap(([name, value]) =>
            value === undefined ? [] : [[name, value] as const],
          ),
        ),
      }
    : { defined: false, name: missing[0] };
}

function undefinedValue(reached: Reached, place: Place, name: string): Ended {
  return stop(
    'failed',
    reached,
    place,
    'undefined value',
    `the value given to ${name} is not defined in this state`,
  );
}

function undefinedVariant(reached: Reached, place: Place): Ended {
  return stop(
    'failed',
    reached,
    place,
    'undefined variant',
    'the variant is not an integer defined in this state',
  );
}

function undefinedGuard(reached: Reached, place: Place): Ended {
  return stop(
    'failed',
    reached,
    place,
    'undefined guard',
    'a guard is not defined in this state',
  );
}

function commandPath(
  commands: readonly GuardedCommand[],
  chosen: GuardedCommand,
): string {
  return `.commands[${String(commands.indexOf(chosen))}].body`;
}

function stop(
  outcome: 'aborted' | 'failed',
  { final, steps }: Reached,
  { position, loopDepth }: Place,
  kind: FailureKind,
  message: string,
): Ended {
  return {
    outcome,
    final,
    steps,
    failure: { kind, position, loopDepth, callDepth: 0, message },
  };
}
