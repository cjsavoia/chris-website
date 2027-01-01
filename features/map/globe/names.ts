import type { Spot } from '../../../shared/robot/camera.ts';

export type Pen = CanvasRenderingContext2D;
export type Inks = { readonly ink: string; readonly page: string; readonly beam: string };
export type Look = 'place' | 'neighborhood' | 'town' | 'street';
export type Name = {
  readonly text: string;
  readonly at: Spot;
  readonly look: Look;
  readonly strength: number;
  readonly turn?: number;
};
export type Box = {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
};
type Room = {
  readonly width: number;
  readonly height: number;
  readonly most: number;
  readonly taken: readonly Box[];
};
export type Written<Kind extends Name> = { readonly name: Kind; readonly box: Box };

type Style = { readonly size: number; readonly weight: number; readonly spacing: number };
const looks: Record<Look, Style> = {
  place: { size: 12, weight: 500, spacing: 0 },
  neighborhood: { size: 11, weight: 600, spacing: 2 },
  town: { size: 10, weight: 500, spacing: 2 },
  street: { size: 11, weight: 400, spacing: 0 },
};
const isArea = (look: Look): boolean => look === 'neighborhood' || look === 'town';
const shownAs = ({ text, look }: Name): string => (isArea(look) ? text.toUpperCase() : text);
const gap = 7;
const halo = 5;
const air = 3;
const shifted = 1.15;

const touch = (one: Box, other: Box): boolean =>
  one.left < other.right &&
  other.left < one.right &&
  one.top < other.bottom &&
  other.top < one.bottom;

const isInside = ({ left, right, top, bottom }: Box, { width, height }: Room): boolean =>
  left >= 0 && right <= width && top >= 0 && bottom <= height;

const pulledIn = (box: Box, { width }: Room): Box => {
  const over = Math.max(0, box.right + air - width) - Math.max(0, air - box.left);
  return { ...box, left: box.left - over, right: box.right - over };
};

const boxesFor = ({ at, look, turn = 0 }: Name, width: number): readonly Box[] => {
  const tall = looks[look].size + 2 * air;
  const around = (wide: number, high: number): Box => ({
    left: at.x - wide / 2,
    right: at.x + wide / 2,
    top: at.y - high / 2,
    bottom: at.y + high / 2,
  });
  if (isArea(look)) {
    const box = around(width + 2 * gap, tall);
    return [0, -1, 1].map((step) => ({
      ...box,
      top: box.top + step * tall * shifted,
      bottom: box.bottom + step * tall * shifted,
    }));
  }
  if (look === 'street') {
    const [along, across] = [Math.abs(Math.cos(turn)), Math.abs(Math.sin(turn))];
    return [around(width * along + tall * across, width * across + tall * along)];
  }
  const { left, right, top, bottom } = around(width, tall);
  return [
    { left: at.x + gap, right: at.x + gap + width, top, bottom },
    { left: at.x - gap - width, right: at.x - gap, top, bottom },
    { left, right, top: at.y - gap - tall, bottom: at.y - gap },
    { left, right, top: at.y + gap, bottom: at.y + gap + tall },
  ];
};

const write = (pen: Pen, { ink, page }: Inks, name: Name, box: Box) => {
  const text = shownAs(name);
  pen.save();
  pen.translate((box.left + box.right) / 2, (box.top + box.bottom) / 2);
  pen.rotate(name.turn ?? 0);
  pen.strokeStyle = page;
  pen.fillStyle = ink;
  pen.globalAlpha = 0.9;
  pen.strokeText(text, 0, 0);
  pen.globalAlpha = name.strength;
  pen.fillText(text, 0, 0);
  pen.restore();
};

export const writeNames = <Kind extends Name>(
  pen: Pen,
  inks: Inks,
  names: readonly Kind[],
  room: Room,
): readonly Written<Kind>[] => {
  const written: Written<Kind>[] = [];
  const { fontFamily } = getComputedStyle(pen.canvas);
  pen.textBaseline = 'middle';
  pen.textAlign = 'center';
  pen.lineJoin = 'round';
  pen.lineWidth = halo;
  for (const name of names) {
    const isTwin = ({ name: { text, look } }: Written<Kind>): boolean =>
      text === name.text && !(look === 'place' && name.look === 'place');
    if (written.some(isTwin)) {
      continue;
    }
    const { size, weight, spacing } = looks[name.look];
    pen.font = `${weight} ${size}px ${fontFamily}`;
    pen.letterSpacing = `${spacing}px`;
    const isOnMap = name.at.x >= 0 && name.at.x <= room.width;
    const box = boxesFor(name, pen.measureText(shownAs(name)).width)
      .map((candidate) => (isArea(name.look) && isOnMap ? pulledIn(candidate, room) : candidate))
      .find(
        (candidate) =>
          isInside(candidate, room) &&
          !room.taken.some((other) => touch(candidate, other)) &&
          !written.some((other) => touch(candidate, other.box)),
      );
    if (box) {
      written.push({ name, box });
      write(pen, inks, name, box);
    }
    if (written.length === room.most) {
      break;
    }
  }
  return written;
};
