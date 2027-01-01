import type { Vector } from '../../../robot/matrix.ts';
import type { Camera } from './camera.ts';
import { dot, onSphere } from './sphere.ts';
import { loadStreetNames, type StreetName } from './street-names.ts';
import type { Index } from './tiles.ts';

export type Label = {
  readonly text: string;
  readonly at: Vector;
  readonly kind: 'neighborhood' | 'town';
};
export type Labels = {
  readonly around: (camera: Camera, places: readonly Vector[]) => readonly Label[];
  readonly streets: (camera: Camera) => readonly StreetName[];
};

const earth = 6371;
const kilometers = { street: 6, neighborhood: 32, town: 90 } as const;
const seen = 2.2;
const ofItsOwn = 1.3;

const isNear = (one: Vector, other: Vector, distance: number): boolean =>
  dot(one, other) > Math.cos(distance);

export const createLabels = (
  index: Index,
  file: ArrayBuffer | undefined,
  arrived: () => void,
): Labels => {
  const rows: readonly (readonly [string, number, number])[] = file
    ? JSON.parse(new TextDecoder().decode(file))
    : [];
  const neighborhoods = rows.map(
    ([text, longitude, latitude]): Label => ({
      text,
      at: onSphere({ longitude, latitude }),
      kind: 'neighborhood',
    }),
  );
  const towns = index.towns.map(
    ([text, longitude, latitude]): Label => ({
      text,
      at: onSphere({ longitude, latitude }),
      kind: 'town',
    }),
  );
  let streets: readonly StreetName[] | undefined;
  const wantStreets = async (): Promise<void> => {
    streets = [];
    streets = await loadStreetNames();
    arrived();
  };

  const near = ({ away, axes }: Camera, farthest: number, labels: readonly Label[]) =>
    away * earth > farthest ? [] : labels.filter(({ at }) => isNear(at, axes.towards, away * seen));

  return {
    around: (camera, places) => {
      const parts = near(camera, kilometers.neighborhood, neighborhoods);
      const counts = new Map(parts.map((part) => [part, 0]));
      for (const place of places) {
        const [nearest] = parts.toSorted((one, other) => dot(other.at, place) - dot(one.at, place));
        if (nearest && isNear(nearest.at, place, ofItsOwn / earth)) {
          counts.set(nearest, (counts.get(nearest) ?? 0) + 1);
        }
      }
      const first = parts.toSorted(
        (one, other) => (counts.get(other) ?? 0) - (counts.get(one) ?? 0),
      );
      const hasParts = first.length > 0;
      return [
        ...first,
        ...near(camera, kilometers.town, towns).filter(
          ({ at }) => !(hasParts && first.some((part) => isNear(part.at, at, ofItsOwn / earth))),
        ),
      ];
    },
    streets: ({ away, axes }) => {
      if (away * earth > kilometers.street) {
        return [];
      }
      if (!streets) {
        void wantStreets();
      }
      return (streets ?? []).filter(({ ends }) => isNear(ends[0], axes.towards, away * seen));
    },
  };
};
