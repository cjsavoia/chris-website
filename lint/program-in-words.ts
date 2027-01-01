import { definePlugin, defineRule, type ESTree } from '@oxlint/plugins';

const programInWords = defineRule({
  meta: { type: 'suggestion' },
  create: ({ report }) => {
    const refuse = (node: ESTree.Node) =>
      report({
        node,
        message:
          'The program only says what the robot does, in order. Put this in conditions.ts, positions.ts, outputs.ts or pace.ts, and use its name here.',
      });
    return {
      ArrowFunctionExpression: refuse,
      FunctionExpression: refuse,
      FunctionDeclaration: refuse,
      ConditionalExpression: refuse,
      IfStatement: refuse,
      BinaryExpression: refuse,
      LogicalExpression: refuse,
    };
  },
});

export default definePlugin({
  meta: { name: 'robot' },
  rules: { 'program-in-words': programInWords },
});
