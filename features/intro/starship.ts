import { type Html, html } from '../../shared/html.ts';

const hull = 45;
const shoulder = 150;
const skirt = 516;
const tileSize = 5.4;

const noseHalf = (y: number): number => hull * Math.sin((Math.PI / 2) * (y / shoulder) ** 0.72);

const halfWidth = (y: number): number => (y < shoulder ? noseHalf(y) : hull);

const forwardFlap = { top: 84, bottom: 158, reach: 70 };
const aftFlap = { top: 392, bottom: 508, reach: 90 };

const flapHalf = (y: number): number => {
  for (const { top, bottom, reach } of [forwardFlap, aftFlap]) {
    const sweep = (bottom - top) * 0.52;
    if (y > top && y < bottom) {
      const root = halfWidth(y);
      return root + (reach - root) * Math.min((y - top) / sweep, 1);
    }
  }
  return 0;
};

const tile = (x: number, y: number): string => {
  const across = tileSize * 0.82;
  const half = tileSize * 0.47;
  return `M${x.toFixed(1)} ${(y - half * 2).toFixed(1)}l${across.toFixed(1)} ${half.toFixed(1)}v${(half * 2).toFixed(1)}l${(-across).toFixed(1)} ${half.toFixed(1)}l${(-across).toFixed(1)} ${(-half).toFixed(1)}v${(-half * 2).toFixed(1)}z`;
};

const tileRows = Array.from({ length: 62 }, (_, row) => {
  const y = 26 + row * tileSize * 1.45;
  const reach = Math.max(halfWidth(y), flapHalf(y)) - tileSize * 0.8;
  const offset = (row % 2) * tileSize * 0.87;
  const columns = Array.from(
    { length: 23 },
    (__, column) => (column - 11) * tileSize * 1.74 + offset,
  );
  return columns
    .filter((x) => Math.abs(x) < reach && Math.abs(Math.abs(x) - halfWidth(y)) > tileSize * 0.7)
    .map((x) => tile(x, y))
    .join('');
});

const nose = Array.from({ length: 16 }, (_, index) => {
  const y = (index / 15) ** 1.6 * shoulder;
  return [noseHalf(y).toFixed(1), y.toFixed(1)] as const;
});

const outline = `M${-hull} ${skirt}V${shoulder}${nose
  .toReversed()
  .map(([x, y]) => `L-${x} ${y}`)
  .join('')}${nose.map(([x, y]) => `L${x} ${y}`).join('')}V${skirt}Z`;

const flap = ({ top, bottom, reach }: typeof aftFlap, side: 1 | -1): string => {
  const sweep = top + (bottom - top) * 0.52;
  return `M${side * halfWidth(top)} ${top}L${side * reach} ${sweep}V${bottom - 5}L${side * halfWidth(bottom)} ${bottom}`;
};

const flaps = ([1, -1] as const)
  .flatMap((side) => [flap(forwardFlap, side), flap(aftFlap, side)])
  .join('');

const engines = [-27, 0, 27]
  .map(
    (x) =>
      `M${x - 5} ${skirt}Q${x - 7} ${skirt + 12} ${x - 11} ${skirt + 20}H${x + 11}Q${x + 7} ${skirt + 12} ${x + 5} ${skirt}`,
  )
  .join('');

const plume = [-36, -28, -20, -12, -4, 4, 12, 20, 28, 36]
  .map(
    (x) =>
      `M${x} ${skirt + 26}C${x * 1.3} ${skirt + 90} ${x * 1.6} ${skirt + 150} ${x * 2.4} ${skirt + 250 - Math.abs(x) * 2}`,
  )
  .join('');

const horizon = (radius: number): string =>
  `M${200 - radius} 1180A${radius} ${radius} 0 0 1 ${200 + radius} 1180`;

export const starship: Html = html`<svg class="intro-art" viewBox="0 0 400 560" aria-hidden="true">
      <g transform="translate(262 62) rotate(24) scale(0.58)">
        <path stroke-width="3" d="${outline}"/>
        <path stroke-width="2.6" d="${flaps}"/>
        <path stroke-width="1.1" d="${tileRows.join('')}"/>
        <path stroke-width="2.4" d="${engines}"/>
        <path stroke-width="1.6" d="${plume}"/>
      </g>
      <path stroke-width="2" d="${horizon(772)}"/>
      <path stroke-width="1" d="${horizon(779)}"/>
      <path stroke-width="0.6" d="${horizon(788)}"/>
    </svg>`;
