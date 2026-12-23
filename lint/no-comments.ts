import { definePlugin, defineRule } from '@oxlint/plugins';

const outsideLink = /https?:\/\/\S+/;

const noComments = defineRule({
  meta: { type: 'suggestion', fixable: 'code' },
  create: ({ sourceCode, report }) => ({
    Program() {
      for (const comment of sourceCode.getAllComments()) {
        if (!outsideLink.test(comment.value)) {
          report({
            loc: comment.loc,
            message:
              'Say it with a name, a type or a test. A comment may stay only if it links to the outside bug it works around.',
            fix: (fixer) => fixer.remove(comment),
          });
        }
      }
    },
  }),
});

export default definePlugin({ meta: { name: 'chris' }, rules: { 'no-comments': noComments } });
