import { type Cell, toolInHand } from './cell.ts';
import type { Etching } from './etching.ts';

const calmly = 0.55;

const perTool =
  (pace: { readonly laser: number; readonly gripper: number }) =>
  (_: unknown, cell: Cell): number =>
    toolInHand(cell) === 'laser' ? pace.laser : pace.gripper;

const gently = perTool({ laser: 4, gripper: Number.POSITIVE_INFINITY });

export const asNeeded = (_: unknown, { scene }: Cell): number => scene.hurry;

export const withThePen = { speed: 6, blend: 0.06 } as const;

export const hovering = { speed: 0.55, blend: 0.1, acceleration: 5 } as const;

export const overDrawing = { speed: 0.55, blend: 0.1, acceleration: 5 } as const;

export const nearTap = {
  speed: perTool({ laser: 0.7, gripper: 1.5 }),
  blend: perTool({ laser: 0.1, gripper: 0.3 }),
  acceleration: gently,
} as const;

export const atTap = { speed: nearTap.speed, acceleration: gently } as const;

export const alongScrollBar = {
  speed: perTool({ laser: calmly, gripper: 1 }),
  blend: perTool({ laser: 0.4, gripper: 0.12 }),
  acceleration: gently,
} as const;

export const toRest = {
  speed: ({ focus }: Etching, cell: Cell): number =>
    cell.scene.writing || focus || toolInHand(cell) === 'laser' ? calmly : cell.scene.hurry,
  acceleration: gently,
} as const;
