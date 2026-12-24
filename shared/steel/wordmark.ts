import { type Html, html } from '../html.ts';

type Glyph = { readonly width: number; readonly strokes: readonly string[] };

const glyphs: Record<string, Glyph> = {
  c: { width: 84, strokes: ['M84 0H30A30 30 0 0 0 0 30V70A30 30 0 0 0 30 100H84'] },
  h: { width: 78, strokes: ['M0 -11V111', 'M78 -11V111', 'M0 50H78'] },
  r: {
    width: 80,
    strokes: ['M0 111V24A24 24 0 0 1 24 0H54A26 26 0 0 1 54 56H34', 'M46 56C66 58 80 74 80 111'],
  },
  i: { width: 0, strokes: ['M0 -11V111'] },
  s: {
    width: 82,
    strokes: ['M82 0H26A25 25 0 0 0 26 50H57A25 25 0 0 1 57 100H0'],
  },
  a: { width: 100, strokes: ['M0 111L38 12Q50 -12 62 12L100 111'] },
  v: { width: 100, strokes: ['M0 -11L38 88Q50 112 62 88L100 -11'] },
  o: {
    width: 92,
    strokes: [
      'M46 0H62A30 30 0 0 1 92 30V70A30 30 0 0 1 62 100H30A30 30 0 0 1 0 70V30A30 30 0 0 1 30 0H46',
    ],
  },
};

const gap = 41;
const tight: Record<string, number> = { sa: -15, av: -46, vo: -15, ia: -10 };
const weight = 22;

export const wordmark = (word: string): Html => {
  const letters = [...word.toLowerCase()];
  let along = weight / 2;
  const strokes = letters.flatMap((letter, index) => {
    const glyph = glyphs[letter];
    if (!glyph) {
      throw new Error(`The wordmark has no letter ${letter} yet. Draw it in ${import.meta.url}.`);
    }
    const left = along;
    along += glyph.width + gap + (tight[letter + (letters[index + 1] ?? '')] ?? 0);
    return glyph.strokes.map(
      (stroke) =>
        html`<path class="steel-letter" transform="translate(${String(left)} 11)" d="${stroke}"/>`,
    );
  });
  const width = String(along - gap + weight / 2);
  return html`<svg viewBox="0 0 ${width} 122" aria-hidden="true">${strokes}</svg>`;
};
