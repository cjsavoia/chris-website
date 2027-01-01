import { onSphere, type Position, radians, type View } from './sphere.ts';
import type { Line } from './world.ts';

const steps = [30, 15, 5, 2, 1, 0.5, 0.2, 0.1, 0.05, 0.02] as const;
const finest = 0.01;
const squaresAcross = 3;
const pole = 90;
const nearPole = 80;
const halfway = 180;
const pieces = { upright: 24, level: 48 } as const;

type Span = { readonly from: number; readonly to: number };

const spread = ({ from, to }: Span, count: number): number[] =>
  Array.from({ length: count + 1 }, (_, index) => from + ((to - from) * index) / count);

const multiplesIn = ({ from, to }: Span, step: number): number[] => {
  const first = Math.ceil(from / step);
  return Array.from(
    { length: Math.floor(to / step) - first + 1 },
    (_, index) => (first + index) * step,
  );
};

const line = (places: readonly Position[]): Line => new Float32Array(places.flatMap(onSphere));

export const gridLines = ({ center, radius, porthole }: View): readonly Line[] => {
  const reach = Math.asin(Math.min(porthole / radius, 1)) / radians;
  const step = steps.find((size) => reach / size > squaresAcross) ?? finest;
  const tall = {
    from: Math.max(center.latitude - reach, -pole),
    to: Math.min(center.latitude + reach, pole),
  };
  const highest = Math.max(Math.abs(tall.from), Math.abs(tall.to));
  const sideways =
    highest > nearPole ? halfway : Math.min(reach / Math.cos(highest * radians), halfway);
  const wide = { from: center.longitude - sideways, to: center.longitude + sideways };
  return [
    ...multiplesIn(wide, step).map((longitude) =>
      line(spread(tall, pieces.upright).map((latitude) => ({ longitude, latitude }))),
    ),
    ...multiplesIn(tall, step).map((latitude) =>
      line(spread(wide, pieces.level).map((longitude) => ({ longitude, latitude }))),
    ),
  ];
};
