import type { Spot } from '../../../shared/robot/camera.ts';
import type { Camera } from './camera.ts';
import { mix } from './sphere.ts';

const grip = { rest: 0.95, swing: 0.2, turn: Math.PI / 90 } as const;
const inside = { left: 0.55, right: 0.78, rightOnPhone: 0.56, top: 0.2, bottom: 0.7 } as const;

const within = (value: number, least: number, most: number): number =>
  Math.min(Math.max(value, least), most);

export const rimOf = (camera: Camera, turned: number): Spot => {
  const { eye, axes, width, height, isPhone } = camera;
  const far = Math.hypot(...eye);
  const angle = grip.rest + grip.swing * Math.sin(turned * grip.turn);
  const horizon = Math.sqrt(1 - 1 / far ** 2);
  const at = mix(
    [eye, 1 / far ** 2],
    [axes.aside, horizon * Math.cos(angle)],
    [axes.ahead, horizon * Math.sin(angle)],
  );
  const spot = camera.toScreen(at, 0.01) ?? { x: width, y: 0 };
  return {
    x: within(spot.x, width * inside.left, width * (isPhone ? inside.rightOnPhone : inside.right)),
    y: within(spot.y, height * inside.top, height * inside.bottom),
  };
};
