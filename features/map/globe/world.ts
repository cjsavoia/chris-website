import type { Vector } from '../../../robot/matrix.ts';
import { load } from '../../../shared/robot/load.ts';
import { onSphere, type Position } from './sphere.ts';

export type Line = Float32Array;
export type World = {
  readonly rings: readonly Line[];
  readonly coast: readonly Line[];
  readonly borders: readonly Line[];
  readonly land: readonly Vector[];
};

const unitsPerDegree = 1000;
const edgeOfTheSheet = 179.99;
const landDots = 14_000;
const goldenAngle = Math.PI * (3 - Math.sqrt(5));
const sheet = { width: 720, height: 360 } as const;

const placesIn = (line: string): readonly Position[] => {
  const steps = line.split(/[ l]/).map(Number);
  let [longitude, latitude] = [0, 0];
  return Array.from({ length: steps.length / 2 }, (_, index) => {
    longitude += (steps[index * 2] ?? 0) / unitsPerDegree;
    latitude -= (steps[index * 2 + 1] ?? 0) / unitsPerDegree;
    return { longitude, latitude };
  });
};

const linesIn = (shape: string): readonly (readonly Position[])[] =>
  shape.split('M').slice(1).map(placesIn);

const isOnEdge = (place: Position | undefined): boolean =>
  Math.abs(place?.longitude ?? 0) > edgeOfTheSheet;

const withoutEdges = (line: readonly Position[]): readonly (readonly Position[])[] => {
  const starts = line.flatMap((place, index) =>
    index === 0 || (isOnEdge(place) && isOnEdge(line[index - 1])) ? [index] : [],
  );
  return starts.map((start, index) => line.slice(start, starts[index + 1]));
};

const trace = (line: readonly Position[]): Line => new Float32Array(line.flatMap(onSphere));

const dotsOn = (coast: string): readonly Vector[] => {
  const canvas = document.createElement('canvas');
  canvas.width = sheet.width;
  canvas.height = sheet.height;
  const pen = canvas.getContext('2d', { willReadFrequently: true });
  if (!pen) {
    return [];
  }
  const scale = sheet.width / 360 / unitsPerDegree;
  pen.setTransform(scale, 0, 0, scale, sheet.width / 2, sheet.height / 2);
  pen.fill(new Path2D(coast), 'evenodd');
  const { data } = pen.getImageData(0, 0, sheet.width, sheet.height);
  return Array.from({ length: landDots }, (_, index): Vector | undefined => {
    const height = 1 - (2 * index + 1) / landDots;
    const east = (index * goldenAngle) % (2 * Math.PI);
    const column = Math.floor(((east / Math.PI + 1) % 2) * (sheet.width / 2));
    const row = Math.floor((0.5 - Math.asin(height) / Math.PI) * sheet.height);
    const isLand = data[(row * sheet.width + column) * 4 + 3];
    const across = Math.sqrt(1 - height * height);
    return isLand ? [across * Math.cos(east), across * Math.sin(east), height] : undefined;
  }).filter((spot) => spot !== undefined);
};

export const loadWorld = async (address: string): Promise<World | undefined> => {
  const file = await load(address);
  const text = file && new TextDecoder().decode(file);
  const shape = (name: string) => text?.match(`id="${name}"\\s+d="([^"]+)"`)?.[1] ?? '';
  const coast = shape('coast');
  return coast
    ? {
        rings: linesIn(coast).map(trace),
        coast: [...linesIn(coast).flatMap(withoutEdges), ...linesIn(shape('lakes'))].map(trace),
        borders: linesIn(shape('borders')).map(trace),
        land: dotsOn(coast),
      }
    : undefined;
};
