import type { Rule } from 'eslint';

/**
 * One exit per function.
 *
 * Dijkstra's structured programming has one entry and one exit, and a return in the middle of a body is the construct
 * that makes a proof obligation about a function depend on the position of a `return` rather than on its text. This rule
 * reports each `return` statement that occurs beyond the first exit a function needs.
 *
 * OFF BY DEFAULT in the shared config, deliberately: the popular style rules push the other way (`prefer-early-return`
 * is in every mainstream preset), so a single-exit rule enabled by default would be rejected by the users it is for.
 * A team that wants derivable functions opts in.
 */
export const singleExitPerFunction: Rule.RuleModule = {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Report a function with more than one exit, which makes its obligations depend on control position',
    },
    schema: [],
    messages: {
      multipleExits:
        'This function has {{count}} exits. A structured function has one, so that what it establishes does not depend on where a `return` sits.',
    },
  },
  create(context) {
    const stack: { readonly node: Rule.Node; count: number }[] = [];

    const enterFunction = (node: Rule.Node): void => {
      stack.push({ node, count: 0 });
    };

    const leaveFunction = (): void => {
      stack.pop();
    };

    return {
      FunctionDeclaration: enterFunction,
      FunctionExpression: enterFunction,
      ArrowFunctionExpression: enterFunction,
      'FunctionDeclaration:exit': leaveFunction,
      'FunctionExpression:exit': leaveFunction,
      'ArrowFunctionExpression:exit': leaveFunction,
      ReturnStatement(node) {
        const frame = stack[stack.length - 1];

        if (frame === undefined) {
          return;
        }

        frame.count += 1;

        if (frame.count > 1) {
          context.report({
            node,
            messageId: 'multipleExits',
            data: { count: String(frame.count) },
          });
        }
      },
    };
  },
};
