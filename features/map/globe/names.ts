import type { Spot } from '../../../shared/robot/camera.ts';
import type { Inks, Pen } from './pen.ts';

export type Name = { readonly text: string; readonly at: Spot; readonly strong: boolean };
type Box = {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
};
export type Written<Kind extends Name> = { readonly name: Kind; readonly box: Box };

const size = 12;
const gap = 7;
const halo = 4;
const air = 3;
const mostNames = 60;

const touch = (one: Box, other: Box): boolean =>
  one.left < other.right &&
  other.left < one.right &&
  one.top < other.bottom &&
  other.top < one.bottom;

const isInside = ({ left, right, top, bottom }: Box, middle: Spot, porthole: number): boolean =>
  [left, right].every((x) =>
    [top, bottom].every((y) => Math.hypot(x - middle.x, y - middle.y) < porthole),
  );

const boxesFor = ({ at }: Name, width: number): readonly Box[] => {
  const [top, bottom] = [at.y - size / 2 - air, at.y + size / 2 + air];
  const across = { left: at.x - width / 2, right: at.x + width / 2 };
  const tall = size + 2 * air;
  return [
    { left: at.x + gap, right: at.x + gap + width, top, bottom },
    { left: at.x - gap - width, right: at.x - gap, top, bottom },
    { ...across, top: at.y - gap - tall, bottom: at.y - gap },
    { ...across, top: at.y + gap, bottom: at.y + gap + tall },
  ];
};

export const writeNames = <Kind extends Name>(
  pen: Pen,
  { ink, page }: Inks,
  names: readonly Kind[],
  { middle, porthole }: { readonly middle: Spot; readonly porthole: number },
): readonly Written<Kind>[] => {
  const written: Written<Kind>[] = [];
  pen.font = `500 ${size}px ${getComputedStyle(pen.canvas).fontFamily}`;
  pen.textBaseline = 'middle';
  pen.lineJoin = 'round';
  pen.lineWidth = halo;
  for (const name of names) {
    const width = pen.measureText(name.text).width;
    const box = boxesFor(name, width).find(
      (candidate) =>
        isInside(candidate, middle, porthole) &&
        !written.some((other) => touch(candidate, other.box)),
    );
    if (box) {
      written.push({ name, box });
      const y = (box.top + box.bottom) / 2;
      pen.strokeStyle = page;
      pen.fillStyle = ink;
      pen.globalAlpha = 0.85;
      pen.strokeText(name.text, box.left, y);
      pen.globalAlpha = name.strong ? 1 : 0.7;
      pen.fillText(name.text, box.left, y);
      pen.globalAlpha = 1;
    }
    if (written.length === mostNames) {
      break;
    }
  }
  return written;
};
