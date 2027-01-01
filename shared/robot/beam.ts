import { add, dot, hypotenuseOf, minus, unit, type Vector } from '../../robot/matrix.ts';
import type { Spot, View } from './camera.ts';

type Ray = { readonly from: Spot; readonly to: Spot };
type Lens = { readonly tip: Vector; readonly direction: Vector };

const raysAtOnce = 7;
const lensRadius = 0.04;
const mirrorsBehindLens = 0.11;

const mirrorsOf = ({ tip, direction }: Lens): Vector => add(tip, direction, -mirrorsBehindLens);

export const angleOff = (view: View, lens: Lens, to: Spot): number =>
  Math.acos(dot(lens.direction, unit(minus(view.toWorld(to), mirrorsOf(lens)))));

const throughLens = (view: View, lens: Lens, to: Spot): Spot => {
  const { tip, direction } = lens;
  const mirrors = mirrorsOf(lens);
  const beam = minus(view.toWorld(to), mirrors);
  const inLens = minus(add(mirrors, beam, mirrorsBehindLens / dot(beam, direction)), tip);
  const aside = Math.min(hypotenuseOf(inLens), lensRadius);
  return view.toScreen(add(tip, unit(inLens), aside));
};

export const raysFrom = (view: View, lens: Lens, spots: readonly Spot[]): readonly Ray[] => {
  const every = Math.ceil(spots.length / raysAtOnce);
  return spots
    .filter((_, index) => index % every === 0 || index === spots.length - 1)
    .map((to) => ({ from: throughLens(view, lens, to), to }));
};

export const showBeam = (beam: SVGElement, rays: readonly Ray[]): void => {
  const last = rays.at(-1);
  beam.toggleAttribute('hidden', !last);
  if (!last) {
    return;
  }
  const path = rays.map(({ from, to }) => `M${from.x} ${from.y}L${to.x} ${to.y}`).join('');
  beam.querySelector('path')?.setAttribute('d', path);
  beam.querySelector('g')?.setAttribute('transform', `translate(${last.to.x} ${last.to.y})`);
};
