import { angleBetween, type Position, radians, toVector } from './sphere.ts';

const day = 86_400_000;
const noonInGreenwich = Date.UTC(2000, 0, 1, 12);

const wrap = (degrees: number): number => ((((degrees + 180) % 360) + 360) % 360) - 180;

export const sunOverhead = (time: number): Position => {
  const days = (time - noonInGreenwich) / day;
  const anomaly = (357.529 + 0.98560028 * days) * radians;
  const seasonal = 280.459 + 0.98564736 * days;
  const orbit = (seasonal + 1.915 * Math.sin(anomaly) + 0.02 * Math.sin(2 * anomaly)) * radians;
  const tilt = (23.439 - 0.00000036 * days) * radians;
  const ascension = Math.atan2(Math.cos(tilt) * Math.sin(orbit), Math.cos(orbit)) / radians;
  const declination = Math.asin(Math.sin(tilt) * Math.sin(orbit)) / radians;
  const turned = 280.46061837 + 360.98564736629 * days;
  return [wrap(ascension - turned), declination];
};

export const sunHeight = (at: Position, time: number): number =>
  90 - angleBetween(toVector(at), toVector(sunOverhead(time))) / radians;
