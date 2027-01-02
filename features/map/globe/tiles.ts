import { load } from '../../../shared/robot/load.ts';
import type { Camera } from './camera.ts';
import { positionOf, radians } from './sphere.ts';

export type Layer = {
  readonly name: 'near' | 'main';
  readonly size: number;
  readonly unit: number;
};
export type Tile = {
  readonly layer: Layer;
  readonly column: number;
  readonly row: number;
  readonly ends: Int16Array;
  readonly kinds: Uint8Array;
  readonly since: number;
};
export type Index = {
  readonly near: readonly string[];
  readonly main: readonly string[];
  readonly towns: readonly (readonly [string, number, number, number])[];
};
export type Tiles = {
  readonly seenBy: (camera: Camera, layer: Layer) => readonly Tile[];
  readonly isWaiting: () => boolean;
};

export const layers = {
  main: { name: 'main', size: 0.25, unit: 5e-5 },
  near: { name: 'near', size: 0.03, unit: 1e-5 },
} as const satisfies Record<string, Layer>;
export const folder = '/images/streets';
const seen = 2.6;

export const readLines = (file: Uint8Array) => {
  const ends: number[] = [];
  const kinds: number[] = [];
  let [place, x, y] = [0, 0, 0];
  const next = (): number => {
    let [value, shift] = [0, 0];
    let part = 128;
    while (part > 127) {
      part = file[place] ?? 0;
      place += 1;
      value += (part % 128) * 2 ** shift;
      shift += 7;
    }
    return value % 2 === 0 ? value / 2 : -(value + 1) / 2;
  };
  while (place < file.length) {
    const kind = file[place] ?? 0;
    place += 1;
    const count = next();
    for (let index = 0; index < count; index += 1) {
      const from = [x, y];
      x += next();
      y += next();
      if (index > 0) {
        ends.push(...from, x, y);
        kinds.push(kind);
      }
    }
  }
  return { ends: new Int16Array(ends), kinds: new Uint8Array(kinds) };
};

export const loadIndex = async (): Promise<Index> => {
  const file = await load(`${folder}/index.json`);
  return file ? JSON.parse(new TextDecoder().decode(file)) : { near: [], main: [], towns: [] };
};

export const createTiles = (index: Index, arrived: () => void): Tiles => {
  const found = new Map<string, Tile | undefined>();
  const waiting = new Set<string>();
  const fetchTile = async (layer: Layer, name: string) => {
    const key = `${layer.name}/${name}`;
    found.set(key, undefined);
    waiting.add(key);
    const file = await load(`${folder}/${key}.bin`);
    const [column = 0, row = 0] = name.split('_').map(Number);
    waiting.delete(key);
    if (file) {
      const since = performance.now();
      found.set(key, { layer, column, row, since, ...readLines(new Uint8Array(file)) });
    }
    arrived();
  };

  return {
    isWaiting: () => waiting.size > 0,
    seenBy: ({ away, axes }, layer) => {
      const { longitude, latitude } = positionOf(axes.towards);
      const tall = (away * seen) / radians + layer.size / 2;
      const wide = (away * seen) / radians / Math.cos(latitude * radians) + layer.size / 2;
      return index[layer.name].flatMap((name) => {
        const [column = 0, row = 0] = name.split('_').map(Number);
        const isSeen =
          Math.abs((column + 0.5) * layer.size - longitude) < wide &&
          Math.abs((row + 0.5) * layer.size - latitude) < tall;
        if (!isSeen) {
          return [];
        }
        const key = `${layer.name}/${name}`;
        if (!found.has(key)) {
          void fetchTile(layer, name);
        }
        return found.get(key) ?? [];
      });
    },
  };
};
