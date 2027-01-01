import type { Spot } from '../../../shared/robot/camera.ts';

export type Pen = CanvasRenderingContext2D;
export type Inks = { readonly ink: string; readonly page: string; readonly beam: string };
export type Name = { readonly text: string; readonly at: Spot; readonly strong: boolean };
type Box = {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
};
type Room = { readonly width: number; readonly height: number; readonly most: number };
export type Written<Kind extends Name> = { readonly name: Kind; readonly box: Box };

const size = 12;
const gap = 7;
const halo = 4;
const air = 3;

const touch = (one: Box, other: Box): boolean =>
  one.left < other.right &&
  other.left < one.right &&
  one.top < other.bottom &&
  other.top < one.bottom;

const isInside = ({ left, right, top, bottom }: Box, { width, height }: Room): boolean =>
  left >= 0 && right <= width && top >= 0 && bottom <= height;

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
  room: Room,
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
        isInside(candidate, room) && !written.some((other) => touch(candidate, other.box)),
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
    if (written.length === room.most) {
      break;
    }
  }
  return written;
};
