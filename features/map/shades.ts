import type { Kind } from './tables.ts';

export const shades = ['beam', 'amber', 'ink', 'slate', 'stone'] as const;
export type Shade = (typeof shades)[number];

export const shadeOf: Record<Kind, Shade> = {
  Food: 'beam',
  Drinks: 'amber',
  Sights: 'ink',
  Stays: 'stone',
  Shops: 'stone',
  Travel: 'stone',
  Work: 'slate',
};
