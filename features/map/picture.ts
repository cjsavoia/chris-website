import { slugOf } from './words.ts';

export const pictureOf = (name: string) =>
  ({
    path: `/images/share/${slugOf(name)}.jpg`,
    description: `A map of ${name} drawn in thin lines, with a tower for every place.`,
  }) as const;
