import { chosen } from '../../../shared/settings/switches.ts';
import type { Shade } from '../shades.ts';
import type { Camera } from './camera.ts';
import { drawCloseUp } from './close.ts';
import type { Labels } from './labels.ts';
import type { Box, Inks, Pen } from './names.ts';
import { coastsFrom, type Ridges, shareOf } from './ridges.ts';
import type { Streets } from './streets.ts';
import type { World } from './world.ts';

export type Ground = {
  readonly world: World;
  readonly ridges: Ridges;
  readonly streets: Streets | undefined;
  readonly labels: Labels;
};

export const drawGround = (
  pen: Pen,
  camera: Camera,
  { world, ridges, streets }: Ground,
  inks: Inks,
  reach: number,
): void => {
  const { zoom, width, height } = camera;
  const clear = 1 - (streets?.clear(camera) ?? 0);
  if (clear > 0) {
    ridges.draw(camera, { ...inks, isDark: chosen().view !== 'light' }, { reach, clear });
    pen.drawImage(ridges.picture, 0, 0, width, height);
  }
  const coasts = clear * shareOf(zoom, coastsFrom.none, coastsFrom.all);
  if (coasts > 0) {
    drawCloseUp(pen, camera, world, inks.ink, coasts);
  }
  if (streets?.isNear(camera)) {
    streets.draw(camera, inks.ink);
    pen.drawImage(streets.picture, 0, 0, width, height);
  }
};

export const inksOf = (canvas: HTMLElement): Inks => {
  const style = getComputedStyle(canvas);
  const named = (name: Shade) => style.getPropertyValue(`--${name}`);
  const { backgroundColor: page } = getComputedStyle(document.body);
  return {
    ink: style.color,
    page,
    shades: {
      beam: style.outlineColor,
      amber: named('amber'),
      ink: style.color,
      slate: named('slate'),
      stone: named('stone'),
    },
  };
};

export const boxesOf = (
  canvas: HTMLElement,
  parts: readonly (Element | null)[],
): readonly Box[] => {
  const { left, top } = canvas.getBoundingClientRect();
  return parts
    .filter((part) => part !== null)
    .map((part) => part.getBoundingClientRect())
    .map((box) => ({
      left: box.left - left,
      right: box.right - left,
      top: box.top - top,
      bottom: box.bottom - top,
    }));
};
