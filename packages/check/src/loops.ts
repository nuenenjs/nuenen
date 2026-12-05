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
  readonly after: State;
  readonly variantBefore: bigint;
  readonly variantAfter: bigint;
};

// The run of a guarded step from `before` that fails to lower the variant, when one can be run.
export function failedStep(
  { commands, variant }: Repetition,
  before: State,
): StepValues | undefined {
  const variantBefore = evaluate(variant, before);

  if (typeof variantBefore !== 'bigint') {
    return undefined;
  }

  return commands
    .filter(({ guard }) => evaluate(guard, before) === true)
    .flatMap(({ body }) => {
      const after = run(body, before);
      const variantAfter =
        after === undefined ? undefined : evaluate(variant, after);

      return after !== undefined &&
        typeof variantAfter === 'bigint' &&
        variantAfter >= variantBefore
        ? [{ after, variantBefore, variantAfter }]
        : [];
    })
    .at(0);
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
  if (predicate.kind !== 'implies') {
    return predicate;
  }

  const { left: antecedent } = predicate;
  const pin = antecedent.kind === 'and' ? antecedent.right : antecedent;

  if (pin.kind !== 'equal' || pin.right.kind !== 'constant') {
    return predicate;
  }

  const { name } = pin.right;

  return substitute(
    withConstantAsVariable(predicate, name),
    new Map([[name, pin.left]]),
  );
}
