import { chosen } from '../../../shared/settings/switches.ts';
import type { Shade } from '../shades.ts';
import type { Camera } from './camera.ts';
import { closeUpFrom, drawCloseUp } from './close.ts';
import type { Labels } from './labels.ts';
import type { Box, Inks, Pen } from './names.ts';
import type { Ridges } from './ridges.ts';
import { clearnessOf, type Streets } from './streets.ts';
import { layers } from './tiles.ts';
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
): void => {
  const { zoom, width, height } = camera;
  if (zoom <= closeUpFrom) {
    ridges.draw(camera, { ...inks, isDark: chosen().view !== 'light' });
    pen.drawImage(ridges.picture, 0, 0, width, height);
    return;
  }
  const clear = streets ? clearnessOf(camera, layers.main) : 0;
  if (clear < 1) {
    drawCloseUp(pen, camera, world, inks.ink, 1 - clear);
  }
  if (streets && clear > 0) {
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

export const boxOf = (canvas: HTMLElement, part: Element | null): Box | undefined => {
  const { left, top } = canvas.getBoundingClientRect();
  const box = part?.getBoundingClientRect();
  return (
    box && {
      left: box.left - left,
      right: box.right - left,
      top: box.top - top,
      bottom: box.bottom - top,
    }
  );
};
