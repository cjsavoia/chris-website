export type Html = { readonly markup: string };

const entities: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
};

const render = (value: string | Html | readonly Html[]): string => {
  if (typeof value === 'string') {
    return value.replace(/[&<>"]/g, (character) => entities[character] ?? character);
  }
  return 'markup' in value ? value.markup : value.map(render).join('');
};

export const html = (
  parts: TemplateStringsArray,
  ...values: (string | Html | readonly Html[])[]
): Html => ({
  markup: String.raw({ raw: parts }, ...values.map(render)),
});
