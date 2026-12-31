import type { Spot } from './camera.ts';

const raysAtOnce = 7;

export const showBeam = (beam: SVGElement, from: Spot, spots: readonly Spot[]): void => {
  const last = spots.at(-1);
  beam.toggleAttribute('hidden', !last);
  if (!last) {
    return;
  }
  const every = Math.ceil(spots.length / raysAtOnce);
  const ends = [...spots.filter((_, index) => index % every === 0), last];
  const rays = ends.map(({ x, y }) => `M${from.x} ${from.y}L${x} ${y}`).join('');
  beam.querySelector('path')?.setAttribute('d', rays);
  beam.querySelector('g')?.setAttribute('transform', `translate(${last.x} ${last.y})`);
};
