import { load } from '../../../shared/robot/load.ts';
import { onSphere, type Position } from './sphere.ts';

export type Ring = Float32Array;
export type World = { readonly shape: Path2D; readonly rings: readonly Ring[] };

export const unitsPerDegree = 1000;

const ringOf = (line: string): Ring => {
  const steps = line.split(/[ l]/).map(Number);
  let [longitude, latitude] = [0, 0];
  const places = Array.from({ length: steps.length / 2 }, (_, index): Position => {
    longitude += (steps[index * 2] ?? 0) / unitsPerDegree;
    latitude -= (steps[index * 2 + 1] ?? 0) / unitsPerDegree;
    return { longitude, latitude };
  });
  return new Float32Array(places.flatMap(onSphere));
};

export const loadWorld = async (address: string): Promise<World | undefined> => {
  const file = await load(address);
  const coast = file && /(?<=id="coast"\s+d=")[^"]+/.exec(new TextDecoder().decode(file))?.[0];
  return coast
    ? { shape: new Path2D(coast), rings: coast.split('M').slice(1).map(ringOf) }
    : undefined;
};
