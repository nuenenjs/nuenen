import type { Rule } from 'eslint';
import type { Node } from 'estree';

/** One of the keys that marks a value as a contract rather than an ordinary object. */
const CONDITION_KEYS = new Set(['requires', 'ensures', 'loop', 'invariant']);

/**
 * A contract value nothing implements.
 *
 * This is the rule an annotation comment makes impossible: a comment cannot be enumerated, so a comment nothing reads
 * is invisible. A contract is an ordinary exported value, so an unused one is an unused export, and a linter can see it.
 *
 * The rule reports an EXPORTED contract-shaped value whose name no OTHER identifier in the file uses. It is deliberately
 * lexical: resolving an import across modules needs type information, and a rule that silently did nothing without a
 * type-aware parser would be worse than one with a stated limit.
 */
export const unusedContract: Rule.RuleModule = {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Report an exported contract value that nothing in its module implements or refers to',
    },
    schema: [],
    messages: {
      unusedContract:
        'The contract `{{name}}` is exported and nothing here refers to it. A contract no `implementsContract` call uses is a guarantee nobody is checking.',
    },
  },
  create(context) {
    const candidates: { readonly name: string; readonly node: Node }[] = [];
    // The identifier that DECLARES a candidate is not a use of it, so it is remembered and excluded when the use count
    // is taken. Without this every exported contract would look used by its own declaration.
    const declarationNodes = new Set<Node>();
    const uses = new Map<string, number>();

    const isContractShaped = (value: Node | undefined): boolean => {
      if (value?.type !== 'ObjectExpression') {
        return false;
      }

      return value.properties.some((property) => {
        if (property.type !== 'Property') {
          return false;
        }

        const { key } = property;

        return key.type === 'Identifier' && CONDITION_KEYS.has(key.name);
      });
    };

    return {
      ExportNamedDeclaration(node) {
        if (node.declaration?.type !== 'VariableDeclaration') {
          return;
        }

        for (const declarator of node.declaration.declarations) {
          const id = declarator.id;
          const init = declarator.init ?? undefined;

          if (id.type !== 'Identifier' || !isContractShaped(init)) {
            continue;
          }

          candidates.push({ name: id.name, node: id });
          declarationNodes.add(id);
        }
      },
      Identifier(node) {
        if (declarationNodes.has(node)) {
          return;
        }

        uses.set(node.name, (uses.get(node.name) ?? 0) + 1);
      },
      'Program:exit'() {
        for (const candidate of candidates) {
          if ((uses.get(candidate.name) ?? 0) > 0) {
            continue;
          }

          context.report({
            node: candidate.node,
            messageId: 'unusedContract',
            data: { name: candidate.name },
          });
        }
      },
    };
  },
};
