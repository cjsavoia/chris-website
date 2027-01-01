import { type Cell, toolInHand } from './cell.ts';
import type { Etching } from './etching.ts';

const calmly = 0.55;

export const quickly = 1.5;
export const withThePen = { speed: 6, blend: 0.06 } as const;
export const hovering = { speed: 0.7, blend: 0.12 } as const;
export const nearTap = 0.3;

export const asNeeded = (_: unknown, { scene }: Cell): number => scene.hurry;

export const overDrawing = {
  speed: ({ focus }: Etching): number => (focus ? calmly : 1),
  blend: ({ focus }: Etching): number => (focus ? 0.6 : 0.06),
} as const;

export const alongScrollBar = {
  speed: (_: unknown, cell: Cell): number => (toolInHand(cell) === 'laser' ? calmly : 1),
  blend: (_: unknown, cell: Cell): number => (toolInHand(cell) === 'laser' ? 0.4 : 0.12),
} as const;

export const toRest = (drawing: Etching, cell: Cell): number => {
  if (cell.scene.writing || drawing.focus) {
    return calmly;
  }
  return toolInHand(cell) === 'laser' ? 1 : cell.scene.hurry;
};
