import type { Vector } from '../../../robot/matrix.ts';
import type { Camera } from './camera.ts';
import { dot, onSphere } from './sphere.ts';
import { loadStreetNames, type StreetName } from './street-names.ts';
import type { Index } from './tiles.ts';

type Label = {
  readonly text: string;
  readonly at: Vector;
  readonly kind: 'neighborhood' | 'town';
};
export type Labels = {
  readonly around: (camera: Camera, places: readonly Vector[]) => readonly Label[];
  readonly streets: (camera: Camera) => readonly StreetName[];
  readonly isWaiting: () => boolean;
};

const earth = 6371;
const kilometers = { street: 6, neighborhood: 32, town: 500 } as const;
const seen = 2.2;
const nearPlace = { neighborhood: 1.3, town: 8 } as const;
const biggestTowns = 8;

const isNear = (one: Vector, other: Vector, distance: number): boolean =>
  dot(one, other) > Math.cos(distance);

const createNearest = (labels: Readonly<Record<Label['kind'], readonly Label[]>>) => {
  const found = new WeakMap<Vector, readonly Label[]>();
  const nearestOf = (kind: Label['kind'], place: Vector): readonly Label[] => {
    let [best, closest]: [Label | undefined, number] = [
      undefined,
      Math.cos(nearPlace[kind] / earth),
    ];
    for (const label of labels[kind]) {
      const closeness = dot(label.at, place);
      if (closeness > closest) {
        [best, closest] = [label, closeness];
      }
    }
    return best ? [best] : [];
  };
  return (place: Vector): readonly Label[] => {
    const known = found.get(place) ?? [
      ...nearestOf('neighborhood', place),
      ...nearestOf('town', place),
    ];
    found.set(place, known);
    return known;
  };
};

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
  let isWaiting = false;
  const wantStreets = async (): Promise<void> => {
    isWaiting = true;
    streets = [];
    streets = await loadStreetNames();
    isWaiting = false;
    arrived();
  };

  const near = ({ away, axes }: Camera, farthest: number, labels: readonly Label[]) =>
    away * earth > farthest ? [] : labels.filter(({ at }) => isNear(at, axes.towards, away * seen));

  const nearestTo = createNearest({ neighborhood: neighborhoods, town: towns });
  const withPlacesFirst = (labels: readonly Label[], places: readonly Vector[]) => {
    const counts = new Map(labels.map((label) => [label, 0]));
    for (const nearest of places.flatMap(nearestTo)) {
      const count = counts.get(nearest);
      if (count !== undefined) {
        counts.set(nearest, count + 1);
      }
    }
    return [...counts].toSorted(([, one], [, other]) => other - one);
  };

  return {
    isWaiting: () => isWaiting,
    around: (camera, places) => {
      const parts = withPlacesFirst(near(camera, kilometers.neighborhood, neighborhoods), places);
      const around = withPlacesFirst(near(camera, kilometers.town, towns), places).filter(
        ([{ at }]) => !parts.some(([part]) => isNear(part.at, at, nearPlace.neighborhood / earth)),
      );
      const withPlaces = around.filter(([, count]) => count > 0);
      const others = around.filter(([, count]) => count === 0).slice(0, biggestTowns);
      return [...parts, ...withPlaces, ...others].map(([label]) => label);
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
