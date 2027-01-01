import type { Vector } from '../../../robot/matrix.ts';
import { load } from '../../../shared/robot/load.ts';
import { onSphere } from './sphere.ts';
import { folder } from './tiles.ts';

export type StreetNames = readonly (readonly [string, number, number, number, number])[];
export type StreetName = { readonly text: string; readonly ends: readonly [Vector, Vector] };

export const loadStreetNames = async (): Promise<readonly StreetName[]> => {
  const file = await load(`${folder}/names.json`);
  const rows: StreetNames = file ? JSON.parse(new TextDecoder().decode(file)) : [];
  return rows.map(([text, west, south, east, north]) => ({
    text,
    ends: [
      onSphere({ longitude: west, latitude: south }),
      onSphere({ longitude: east, latitude: north }),
    ],
  }));
};
