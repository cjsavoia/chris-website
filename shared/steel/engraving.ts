import type { Point } from './steel.ts';

export type Engraving = {
  readonly marks: HTMLCanvasElement;
  readonly recipe: HTMLCanvasElement;
  readonly spotAt: (progress: number) => Spot | undefined;
};

type Spot = Point & { readonly stroke: number };

type Stroke = {
  readonly points: readonly Point[];
  readonly outline: Path2D;
  readonly matrix: DOMMatrix;
  readonly width: number;
  readonly isLetter: boolean;
  readonly start: number;
  readonly end: number;
};

const letterWeight = 22;
const spacing = 5;
const letterPace = 2.6;
const fadeAbove = 70;
const bands = [1, 0.66, 0.5, 0.16] as const;

const createPen = (width: number, height: number): CanvasRenderingContext2D => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const pen = canvas.getContext('2d');
  if (!pen) {
    throw new Error('The browser refused to draw the engraving.');
  }
  pen.fillStyle = '#000';
  pen.fillRect(0, 0, width, height);
  return pen;
};

const readStrokes = (plate: HTMLElement, scale: number): Stroke[] => {
  const area = plate.getBoundingClientRect();
  const toPlate = new DOMMatrix().scale(scale).translate(-area.left, -area.top);
  const paths = [...plate.querySelectorAll<SVGPathElement>('svg path')];
  const measuredPaths = paths.map((path) => {
    const matrix = toPlate.multiply(DOMMatrix.fromMatrix(path.getScreenCTM() ?? undefined));
    const size = Math.hypot(matrix.a, matrix.b);
    const length = path.getTotalLength();
    const count = Math.max(Math.ceil((length * size) / (spacing * scale)), 2);
    const points = Array.from({ length: count + 1 }, (_, index) => {
      const point = path.getPointAtLength((length * index) / count);
      return matrix.transformPoint(new DOMPoint(point.x, point.y));
    });
    const isLetter = path.classList.contains('steel-letter');
    const effort = isLetter
      ? (length * size) / letterPace
      : Math.min(length * size * 0.35, 900 * scale);
    return { path, matrix, points, isLetter, effort };
  });
  measuredPaths.sort((one, other) => Number(other.isLetter) - Number(one.isLetter));
  const total = measuredPaths.reduce((sum, { effort }) => sum + effort, 0);
  let spent = 0;
  return measuredPaths.map(({ path, matrix, points, isLetter, effort }) => {
    const start = spent / total;
    spent += effort;
    return {
      points,
      outline: new Path2D(path.getAttribute('d') ?? ''),
      matrix,
      width: isLetter ? letterWeight : Number(path.getAttribute('stroke-width') ?? 1),
      isLetter,
      start,
      end: spent / total,
    };
  });
};

const trace = (
  pen: CanvasRenderingContext2D,
  stroke: Stroke,
  color: string,
  width: number,
): void => {
  pen.setTransform(stroke.matrix);
  pen.strokeStyle = color;
  pen.lineWidth = width;
  pen.stroke(stroke.outline);
};

const drawMarks = (
  pen: CanvasRenderingContext2D,
  strokes: readonly Stroke[],
  nameTop: number,
  scale: number,
): void => {
  const letters = strokes.filter(({ isLetter }) => isLetter);
  for (const stroke of strokes.filter(({ isLetter }) => !isLetter)) {
    const size = Math.hypot(stroke.matrix.a, stroke.matrix.b);
    trace(pen, stroke, '#fff', Math.max(stroke.width, (0.8 * scale) / size));
  }
  pen.setTransform(1, 0, 0, 1, 0, 0);
  const fade = pen.createLinearGradient(0, nameTop - fadeAbove * scale, 0, nameTop);
  fade.addColorStop(0, 'rgb(0 0 0 / 0)');
  fade.addColorStop(1, '#000');
  pen.fillStyle = fade;
  pen.fillRect(0, nameTop - fadeAbove * scale, pen.canvas.width, pen.canvas.height);
  bands.forEach((band, index) => {
    for (const stroke of letters) {
      trace(pen, stroke, index % 2 === 0 ? '#fff' : '#000', letterWeight * band);
    }
  });
};

const drawRecipe = (pen: CanvasRenderingContext2D, stroke: Stroke, scale: number): void => {
  const size = Math.hypot(stroke.matrix.a, stroke.matrix.b);
  pen.setTransform(1, 0, 0, 1, 0, 0);
  pen.lineWidth = stroke.width * size + 5 * scale;
  const { width, height } = pen.canvas;
  for (let index = 1; index < stroke.points.length; index += 1) {
    const from = stroke.points[index - 1];
    const to = stroke.points[index];
    if (!from || !to) {
      continue;
    }
    const time = stroke.start + ((stroke.end - stroke.start) * index) / stroke.points.length;
    const film = stroke.isLetter ? to.x / width : 0.35 + (1 - to.y / height) * 0.6;
    const lean = Math.min(
      (3 * scale) / Math.max(Math.hypot(to.x - from.x, to.y - from.y), 0.01),
      1,
    );
    pen.strokeStyle = `rgb(${Math.round(4 + time * 250)} ${Math.round(film * 255)} 0)`;
    pen.beginPath();
    pen.moveTo(from.x - (to.x - from.x) * lean, from.y - (to.y - from.y) * lean);
    pen.lineTo(to.x, to.y);
    pen.stroke();
  }
};

export const drawEngraving = (plate: HTMLElement, scale: number): Engraving => {
  const width = Math.round(plate.clientWidth * scale);
  const height = Math.round(plate.clientHeight * scale);
  const strokes = readStrokes(plate, scale);
  const marks = createPen(width, height);
  const recipe = createPen(width, height);
  const name = plate.querySelector('h1 svg')?.getBoundingClientRect();
  const nameTop = (name?.top ?? 0) - plate.getBoundingClientRect().top - 6;
  drawMarks(marks, strokes, nameTop * scale, scale);
  for (const stroke of [...strokes].reverse()) {
    drawRecipe(recipe, stroke, scale);
  }
  return {
    marks: marks.canvas,
    recipe: recipe.canvas,
    spotAt: (progress) => {
      const stroke = strokes.find(({ end }) => end >= progress);
      if (!stroke || progress >= 1) {
        return;
      }
      const part = (progress - stroke.start) / (stroke.end - stroke.start);
      const point = stroke.points[Math.round(part * (stroke.points.length - 1))];
      return point && { x: point.x / width, y: 1 - point.y / height, stroke: stroke.start };
    },
  };
};
