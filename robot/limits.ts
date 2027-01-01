import { expect } from '@playwright/test';
import type { createGauge } from './gauge.ts';

const fastest = { tip: 5, joints: [180, 180, 240, 300, 300, 300] } as const;
const clearBy = 15;
const rounding = 0.01;

export const expectWithinLimits = (
  { peaks, closest }: ReturnType<typeof createGauge>,
  tipLimit: number = fastest.tip,
): void => {
  expect(peaks.tip, 'meters per second at the tip').toBeLessThan(tipLimit + rounding);
  for (const [index, limit] of fastest.joints.entries()) {
    const name = `degrees per second in joint ${index + 1}`;
    expect(peaks.joints[index], name).toBeLessThan(limit + rounding);
  }
  for (const [name, degrees] of Object.entries(closest)) {
    expect(degrees, `degrees from the ${name} singularity`).toBeGreaterThan(clearBy);
  }
};
