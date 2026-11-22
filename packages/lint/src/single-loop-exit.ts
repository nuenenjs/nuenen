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
    // A stack of the constructs a `break` can target, so each `break` is attributed to the NEAREST one. A `break` inside
    // a `switch` belongs to the switch, not to a surrounding loop; reporting it as a loop exit was a false positive on
    // ordinary code, probe-confirmed.
    const targets: ('loop' | 'switch')[] = [];

    const enterLoop = (): void => {
      targets.push('loop');
    };

    const enterSwitch = (): void => {
      targets.push('switch');
    };

    const leave = (): void => {
      targets.pop();
    };

    return {
      ForStatement: enterLoop,
      ForInStatement: enterLoop,
      ForOfStatement: enterLoop,
      WhileStatement: enterLoop,
      DoWhileStatement: enterLoop,
      SwitchStatement: enterSwitch,
      'ForStatement:exit': leave,
      'ForInStatement:exit': leave,
      'ForOfStatement:exit': leave,
      'WhileStatement:exit': leave,
      'DoWhileStatement:exit': leave,
      'SwitchStatement:exit': leave,
      BreakStatement(node) {
        // A `break` outside any construct is a syntax error the parser has already reported, and a LABELLED break leaves
        // a named construct, so neither is this loop's exit.
        if (targets[targets.length - 1] !== 'loop' || node.label !== null) {
          return;
        }

        context.report({ node, messageId: 'earlyExit' });
      },
    };
  },
};
