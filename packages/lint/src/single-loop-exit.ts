import type { Rule } from 'eslint';

/**
 * One exit per loop.
 *
 * A `break` out of a loop body is the construct that makes a loop's invariant depend on a condition nobody wrote beside
 * the invariant. Dijkstra's loop shape is a single guarded command with one exit condition; this rule reports every
 * `break` that leaves a loop early, so a loop whose obligations a reader can state is the one that passes.
 *
 * OFF BY DEFAULT in the shared config for the same reason `single-exit-per-function` is: mainstream presets allow
 * `break`, and a rule that rejects ordinary code cannot be enabled by default without being turned off by every user.
 */
export const singleExitPerLoop: Rule.RuleModule = {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Report a loop with an early exit, which makes its invariant depend on the break condition',
    },
    schema: [],
    messages: {
      earlyExit:
        'This loop exits before its guard. A structured loop has one exit condition, so that its invariant can be stated beside it.',
    },
  },
  create(context) {
    const loops: string[] = [];

    const enter = (): void => {
      loops.push('loop');
    };

    const leave = (): void => {
      loops.pop();
    };

    return {
      ForStatement: enter,
      ForInStatement: enter,
      ForOfStatement: enter,
      WhileStatement: enter,
      DoWhileStatement: enter,
      'ForStatement:exit': leave,
      'ForInStatement:exit': leave,
      'ForOfStatement:exit': leave,
      'WhileStatement:exit': leave,
      'DoWhileStatement:exit': leave,
      BreakStatement(node) {
        // A `break` outside any loop is a syntax error the parser has already reported, and a LABELLED break leaves an
        // outer loop, so it is not this loop's exit and must not count against it.
        if (loops.length === 0 || node.label !== null) {
          return;
        }

        context.report({ node, messageId: 'earlyExit' });
      },
    };
  },
};
