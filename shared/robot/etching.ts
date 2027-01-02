import type { Vector } from '../../robot/matrix.ts';
import { must } from '../must.ts';
import type { Spot } from './camera.ts';
import { load } from './load.ts';

type Line = readonly Spot[];
export type Etching = {
  readonly focus?: () => Spot;
  readonly ahead?: (share: number) => Spot;
  readonly length?: () => number;
  readonly lines: readonly (readonly Vector[])[];
  readonly box: () => DOMRect;
  readonly corner: () => Spot;
  readonly isStarted: () => boolean;
  readonly isDone: () => boolean;
  readonly etch: (share: number) => readonly Spot[];
  readonly finish: () => void;
  readonly clear: () => void;
};

export const drawingSize = { width: 400, height: 300 } as const;
const { width, height } = drawingSize;
const vectorGraphics = 'http://www.w3.org/2000/svg';

const linesIn = (shape: string): readonly Line[] =>
  shape
    .split('M')
    .slice(1)
    .map((line) =>
      line.split('L').map((pair) => {
        const [x = 0, y = 0] = pair.split(' ').map(Number);
        return { x, y };
      }),
    );

type Stroke = { readonly from: Spot; readonly to: Spot; readonly start: number };

const strokesOf = (lines: readonly Line[]) => {
  const strokes: Stroke[] = [];
  let length = 0;
  for (const line of lines) {
    for (const [index, to] of line.slice(1).entries()) {
      const from = line[index] ?? to;
      strokes.push({ from, to, start: length });
      length += Math.hypot(to.x - from.x, to.y - from.y);
    }
  }
  return { strokes, length };
};

export const loadEtching = async (holder: HTMLElement): Promise<Etching | undefined> => {
  const file = await load(must(holder, 'img', HTMLImageElement).src);
  const shape = file && /(?<=\sd=")[^"]+/.exec(new TextDecoder().decode(file))?.[0];
  if (!shape) {
    return;
  }
  const lines = linesIn(shape);
  const { strokes, length } = strokesOf(lines);
  const canvas = document.createElementNS(vectorGraphics, 'svg');
  canvas.setAttribute('viewBox', `0 0 ${width} ${height}`);
  canvas.setAttribute('aria-hidden', 'true');
  holder.append(canvas);
  let etched = 0;
  const rightmost = lines.flat().reduce((best, spot) => (spot.x > best.x ? spot : best));
  const onScreen = ({ x, y }: Spot): Spot => {
    const { left, top, width: wide } = holder.getBoundingClientRect();
    return { x: left + (x / width) * wide, y: top + (y / width) * wide };
  };

  const isJoined = (index: number): boolean =>
    index + 1 < strokes.length && strokes[index + 1]?.from === strokes[index]?.to;

  const draw = (path: string) => {
    const element = document.createElementNS(vectorGraphics, 'path');
    element.setAttribute('d', path);
    return element;
  };
  const finish = () => {
    etched = strokes.length;
    canvas.replaceChildren(draw(shape));
  };

  return {
    lines: lines.map((line) =>
      line.map(({ x, y }): Vector => [x / width - 0.5, 0, (height / 2 - y) / width]),
    ),
    ahead: (share) => {
      const reached = (strokes[etched]?.start ?? length) + share * length;
      let index = etched;
      while ((strokes[index + 1]?.start ?? length) < reached && isJoined(index)) {
        index += 1;
      }
      const stroke = strokes[index] ?? strokes.at(-1);
      return onScreen((share > 0 ? stroke?.to : stroke?.from) ?? rightmost);
    },
    length: () => (length / width) * holder.getBoundingClientRect().width,
    corner: () => onScreen(rightmost),
    box: () => holder.getBoundingClientRect(),
    isStarted: () => etched > 0,
    isDone: () => etched === strokes.length,
    finish,
    clear: () => {
      etched = 0;
      canvas.replaceChildren();
    },
    etch: (share) => {
      const reached = (strokes[etched]?.start ?? length) + share * length;
      const next = strokes.findIndex(({ start }) => start > reached);
      const now = strokes.slice(etched, next < 0 ? strokes.length : next);
      etched += now.length;
      if (etched === strokes.length) {
        finish();
      } else {
        canvas.append(
          draw(now.map(({ from, to }) => `M${from.x} ${from.y}L${to.x} ${to.y}`).join('')),
        );
      }
      return now.map(({ to }) => onScreen(to));
    },
  };
};
