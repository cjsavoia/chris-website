import { definePlugin, defineRule, type ESTree } from '@oxlint/plugins';

const inFeature = /features\/(?<name>[a-z][\w-]*)\//;

const ownFolder = defineRule({
  meta: { type: 'problem' },
  create: ({ filename, report }) => {
    const own = filename.match(inFeature)?.groups?.name;
    const check = (node: ESTree.Node, text: string) => {
      const named = text.match(inFeature)?.groups?.name;
      if (named && named !== own) {
        report({
          node,
          message: own
            ? `Only features/${named}/ may use its files, so that features can change at the same time. Move what both need into shared/.`
            : `Nothing outside features/${named}/ may name it, so that features can change at the same time. Put this in its folder, or find every feature with features/*/.`,
        });
      }
    };
    return {
      Literal: (node) => check(node, String(node.value)),
      TemplateElement: (node) => check(node, node.value.raw),
    };
  },
});

export default definePlugin({ meta: { name: 'features' }, rules: { 'own-folder': ownFolder } });
