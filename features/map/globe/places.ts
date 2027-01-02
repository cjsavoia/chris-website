import { type Inks, type Name, type Pen, type Written, writeNames } from './names.ts';
import { drawTowers, type Standing } from './towers.ts';

const onGround = ['street', 'town', 'neighborhood'] as const;
const onTop = ['town', 'neighborhood', 'place'] as const;
const picked = ['picked'] as const;

export const drawPlaces = (
  pen: Pen,
  standing: readonly Standing<unknown>[],
  written: readonly Written<Name>[],
  inks: Inks,
): void => {
  writeNames(pen, inks, written, { halos: onGround, words: ['street'] });
  drawTowers(pen, standing, inks);
  writeNames(pen, inks, written, { halos: ['place'], words: onTop });
  writeNames(pen, inks, written, { halos: picked, words: picked });
};
