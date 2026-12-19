import {
  evaluate,
  substitute,
  variable,
  type Expression,
  type State,
  type Statement,
} from '@nuenen/calculus';
import { withPartsRewritten } from './parts.ts';
import { run } from './run.ts';

export type Repetition = Extract<Statement, { readonly kind: 'repetition' }>;

// The loops in the order calculus numbers their obligations: each loop before the loops in its body.
export function loopsIn(statement: Statement): readonly Repetition[] {
  switch (statement.kind) {
    case 'compose': {
      return statement.statements.flatMap(loopsIn);
    }
    case 'alternative': {
      return statement.commands.flatMap(({ body }) => loopsIn(body));
    }
    case 'repetition': {
      return statement.commands.length === 0
        ? []
        : [
            statement,
            ...statement.commands.flatMap(({ body }) => loopsIn(body)),
          ];
    }
    case 'local': {
      return loopsIn(statement.body);
    }
    default: {
      return [];
    }
  }
}

export type StepValues = {
  readonly after?: State;
  readonly variantBefore: bigint;
  readonly variantAfter?: bigint;
};

// The run of a guarded step from `before` that fails to lower the variant, or the variant before it alone when no run gives an after-state.
export function failedStep(
  { commands, variant }: Repetition,
  before: State,
): StepValues | undefined {
  const variantBefore = evaluate(variant, before);

  if (typeof variantBefore !== 'bigint') {
    return undefined;
  }

  const failing = commands
    .filter(({ guard }) => evaluate(guard, before) === true)
    .flatMap(({ body }) => run(body, before))
    .flatMap((after) => {
      const variantAfter = evaluate(variant, after);

      return typeof variantAfter === 'bigint' && variantAfter >= variantBefore
        ? [{ after, variantBefore, variantAfter }]
        : [];
    })
    .at(0);

  return failing ?? { variantBefore };
}

function withConstantAsVariable(
  expression: Expression,
  name: string,
): Expression {
  if (expression.kind === 'constant') {
    return expression.name === name ? variable(name) : expression;
  }

  return withPartsRewritten(expression, (part) =>
    withConstantAsVariable(part, name),
  );
}

// The step obligation holds its variant's value before the step in a fresh constant that only `variant = constant`
// pins, so writing the variant in the constant's place states the same obligation over the program's own names.
export function withVariantPinned(predicate: Expression): Expression {
  // Stryker disable next-line BlockStatement: calculus states every step obligation as an implication, so this branch is never taken
  if (predicate.kind !== 'implies') {
    return predicate;
  }

  const { left: antecedent } = predicate;
  const pin = antecedent.kind === 'and' ? antecedent.right : antecedent;

  // Stryker disable next-line LogicalOperator,BlockStatement: calculus ends every step antecedent with variant = constant, so both tests are always false
  if (pin.kind !== 'equal' || pin.right.kind !== 'constant') {
    return predicate;
  }

  const { name } = pin.right;

  return substitute(
    withConstantAsVariable(predicate, name),
    new Map([[name, pin.left]]),
  );
}
