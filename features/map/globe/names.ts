import type { Spot } from '../../../shared/robot/camera.ts';
import type { Shade } from '../shades.ts';

export type Pen = CanvasRenderingContext2D;
export type Inks = {
  readonly ink: string;
  readonly page: string;
  readonly shades: Record<Shade, string>;
};
type Look = 'picked' | 'place' | 'neighborhood' | 'town' | 'street';
export type Name = {
  readonly text: string;
  readonly at: Spot;
  readonly look: Look;
  readonly strength: number;
  readonly turn?: number;
  readonly radius?: number;
  readonly size?: number;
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
  readonly dots: readonly Spot[];
};
export type Written<Kind extends Name> = { readonly name: Kind; readonly box: Box };

type Style = { readonly size: number; readonly weight: number; readonly spacing: number };
const looks: Record<Look, Style> = {
  picked: { size: 16, weight: 700, spacing: 0 },
  place: { size: 12, weight: 500, spacing: 0 },
  neighborhood: { size: 11, weight: 600, spacing: 2 },
  town: { size: 10, weight: 500, spacing: 2 },
  street: { size: 11, weight: 400, spacing: 0 },
};
const isArea = (look: Look): boolean => look === 'neighborhood' || look === 'town';
const shownAs = ({ text, look }: Name): string => (isArea(look) ? text.toUpperCase() : text);
const gap = 4;
const halo = 5;
const haloFrom = 3;
const air = 3;
const dotSize = 6;
const nudges = [0, -0.6, 0.6, -1.15, 1.15].flatMap((down) =>
  [0, -0.2, 0.2, -0.4, 0.4].map((aside) => [aside, down] as const),
);

const touch = (one: Box, other: Box): boolean =>
  one.left < other.right &&
  other.left < one.right &&
  one.top < other.bottom &&
  other.top < one.bottom;

const isInside = ({ left, right, top, bottom }: Box, { width, height }: Room): boolean =>
  left >= 0 && right <= width && top >= 0 && bottom <= height;

const dotsIn = ({ left, right, top, bottom }: Box, { dots }: Room): number =>
  dots.filter(
    ({ x, y }) =>
      x > left - dotSize && x < right + dotSize && y > top - dotSize && y < bottom + dotSize,
  ).length;

const pulledIn = (box: Box, { width }: Room): Box => {
  const over = Math.max(0, box.right + air - width) - Math.max(0, air - box.left);
  return { ...box, left: box.left - over, right: box.right - over };
};

const pickedRoom = 8;
const keptInside = (box: Box, { width, height }: Room): Box => {
  const aside = Math.max(0, air - box.left) - Math.max(0, box.right + air - width);
  const down = Math.max(0, air - box.top) - Math.max(0, box.bottom + air - height);
  return {
    left: box.left + aside,
    right: box.right + aside,
    top: box.top + down,
    bottom: box.bottom + down,
  };
};

const boxesFor = ({ at, look, turn = 0, radius = 0 }: Name, width: number): readonly Box[] => {
  const off = radius + (look === 'picked' ? pickedRoom : gap);
  const tall = looks[look].size + 2 * air;
  const around = (wide: number, high: number): Box => ({
    left: at.x - wide / 2,
    right: at.x + wide / 2,
    top: at.y - high / 2,
    bottom: at.y + high / 2,
  });
  if (isArea(look)) {
    const box = around(width + 4 * gap, tall);
    return nudges.map(([aside, down]) => ({
      left: box.left + aside * width,
      right: box.right + aside * width,
      top: box.top + down * tall,
      bottom: box.bottom + down * tall,
    }));
  }
  if (look === 'street') {
    const [along, across] = [Math.abs(Math.cos(turn)), Math.abs(Math.sin(turn))];
    return [around(width * along + tall * across, width * across + tall * along)];
  }
  const { left, right, top, bottom } = around(width, tall);
  return [
    { left: at.x + off, right: at.x + off + width, top, bottom },
    { left: at.x - off - width, right: at.x - off, top, bottom },
    { left, right, top: at.y - off - tall, bottom: at.y - off },
    { left, right, top: at.y + off, bottom: at.y + off + tall },
  ];
};

const setType = (pen: Pen, { look, size = looks[look].size }: Name, family: string): void => {
  const { weight, spacing } = looks[look];
  pen.font = `${weight} ${size}px ${family}`;
  pen.letterSpacing = `${spacing}px`;
};

export const placeNames = <Kind extends Name>(
  pen: Pen,
  names: readonly Kind[],
  room: Room,
): readonly Written<Kind>[] => {
  const written: Written<Kind>[] = [];
  const { fontFamily } = getComputedStyle(pen.canvas);
  for (const name of names) {
    const isTwin = ({ name: { text, look } }: Written<Kind>): boolean =>
      text === name.text && !(look === 'place' && name.look === 'place');
    if (written.some(isTwin)) {
      continue;
    }
    setType(pen, name, fontFamily);
    const isOnMap = name.at.x >= 0 && name.at.x <= room.width;
    const boxes = boxesFor(name, pen.measureText(shownAs(name)).width);
    const best = boxes
      .map((candidate) => (isArea(name.look) && isOnMap ? pulledIn(candidate, room) : candidate))
      .filter(
        (candidate) =>
          isInside(candidate, room) &&
          !room.taken.some((other) => touch(candidate, other)) &&
          !written.some((other) => touch(candidate, other.box)),
      )
      .sort((one, other) => dotsIn(one, room) - dotsIn(other, room))[0];
    const [below] = boxes.slice(-1);
    const box = best ?? (name.look === 'picked' && below ? keptInside(below, room) : undefined);
    if (box) {
      written.push({ name, box });
    }
    if (written.length === room.most) {
      break;
    }
  }
  return written;
};

export const writeNames = (
  pen: Pen,
  { ink, page }: Inks,
  written: readonly Written<Name>[],
  layers: { readonly halos: readonly Look[]; readonly words: readonly Look[] },
): void => {
  const { fontFamily } = getComputedStyle(pen.canvas);
  pen.textBaseline = 'middle';
  pen.textAlign = 'center';
  pen.lineJoin = 'round';
  pen.lineWidth = halo;
  pen.strokeStyle = page;
  pen.fillStyle = ink;
  for (const { name, box } of written) {
    const text = shownAs(name);
    setType(pen, name, fontFamily);
    pen.save();
    pen.translate((box.left + box.right) / 2, (box.top + box.bottom) / 2);
    pen.rotate(name.turn ?? 0);
    if (layers.halos.includes(name.look)) {
      pen.globalAlpha = 0.9 * Math.min(name.strength * haloFrom, 1);
      pen.strokeText(text, 0, 0);
    }
    if (layers.words.includes(name.look)) {
      pen.globalAlpha = name.strength;
      pen.fillText(text, 0, 0);
    }
    pen.restore();
  }
};
