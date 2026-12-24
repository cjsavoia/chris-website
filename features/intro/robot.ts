import { type Html, html } from '../../shared/html.ts';

type Station = readonly [along: number, half: number];
type Tube = {
  readonly from: number;
  readonly length: number;
  readonly to: number;
  readonly stations: readonly Station[];
};

const upperArm = 425;
const forearm = 392.2;
const wristLength = 99.7;
const flangeLength = 99.6;
const bigJoint = 60;
const smallJoint = 39;

const around = [-90, -66, -46, -28, -12, 4, 20, 36, 54, 74, 90].map((angle) =>
  Math.sin((angle * Math.PI) / 180),
);

const line = (points: readonly Station[]): string =>
  `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`;

const edge = (radius: number, offset: number): number =>
  Math.sqrt(Math.max(radius ** 2 - offset ** 2, 0));

const tube = ({ from, length, to, stations }: Tube): string => {
  const first = stations[0]?.[1] ?? 0;
  const last = stations.at(-1)?.[1] ?? 0;
  const lengthwise = around.map((side) =>
    line([
      [edge(from, side * first), side * first],
      ...stations.map(([along, half]): Station => [along, side * half]),
      [length - edge(to, side * last), side * last],
    ]),
  );
  const bands = stations.map(([along, half]) => `M${along} ${-half}V${half}`);
  return [...lengthwise, ...bands].join('');
};

const ring = (radius: number, x = 0, y = 0): string =>
  `M${x + radius} ${y}A${radius} ${radius} 0 1 1 ${x - radius} ${y}A${radius} ${radius} 0 1 1 ${x + radius} ${y}`;

const cap = (radius: number): string =>
  [1, 0.9, 0.74, 0.58, 0.42, 0.26, 0.1].map((part) => ring(radius * part)).join('');

const pedestal = tube({
  from: bigJoint,
  length: 162.5,
  to: 0,
  stations: [
    [64, 58],
    [78, 58],
    [122, 58],
    [142, 75],
    [162.5, 75],
  ],
});

const upperTube = tube({
  from: bigJoint,
  length: upperArm,
  to: bigJoint,
  stations: [
    [62, 57],
    [82, 57],
    [100, 42],
    [320, 38],
    [340, 57],
    [362, 57],
  ],
});

const foreTube = tube({
  from: bigJoint,
  length: forearm,
  to: smallJoint,
  stations: [
    [62, 48],
    [82, 47],
    [100, 37],
    [340, 37],
  ],
});

const wrist = tube({
  from: smallJoint,
  length: wristLength + 44,
  to: 0,
  stations: [
    [46, 37],
    [54, 37],
    [wristLength + 30, 37],
    [wristLength + 38, 32],
    [wristLength + 44, 21],
  ],
});

const flange = tube({
  from: 37,
  length: flangeLength + 50,
  to: 0,
  stations: [
    [46, 37],
    [flangeLength - 8, 37],
    [flangeLength, 34],
    [flangeLength + 2, 37],
    [flangeLength + 34, 37],
    [flangeLength + 50, 33],
  ],
});

const linkLength = 56;
const swing = 0.62;

const link = (x: number, y: number, half: number): string => {
  const sideways = [Math.cos(swing) * half, -Math.sin(swing) * half] as const;
  const end = [x + Math.cos(swing) * linkLength, y + Math.sin(swing) * linkLength] as const;
  const from = [x - sideways[1], y - sideways[0]] as const;
  return `M${from[0]} ${from[1]}L${end[0] - sideways[1]} ${end[1] - sideways[0]}A${half} ${half} 0 0 1 ${end[0] + sideways[1]} ${end[1] + sideways[0]}L${x + sideways[1]} ${y + sideways[0]}A${half} ${half} 0 0 1 ${from[0]} ${from[1]}${ring(half * 0.4, x, y)}${ring(half * 0.4, end[0], end[1])}`;
};

const tipAt = [74 + Math.cos(swing) * linkLength, 30 + Math.sin(swing) * linkLength] as const;

const fingertip = `${line(
  [
    [-9, -7],
    [-7, 7],
    [5, 8],
    [49, -9],
    [49, -16],
    [47, -20],
    [5, -20],
    [5, -16],
    [-9, -7],
  ].map(([x = 0, y = 0]): Station => [tipAt[0] + x, tipAt[1] + y]),
)}${Array.from({ length: 9 }, (_, index) => `M${(tipAt[0] + 9 + index * 4.5).toFixed(1)} ${(tipAt[1] - 20).toFixed(1)}v-3.5`).join('')}`;

const finger = `${link(74, 30, 7.5)}${link(88, 13, 5.5)}${fingertip}`;
const palm = 'M50 -37H66V37H50M66 -22H90V22H66';

const joint = (along: number, degrees: number): string =>
  `translate(${along} 0) rotate(${degrees})`;

export const robot: Html = html`<svg class="intro-art intro-robot" viewBox="0 0 400 560" aria-hidden="true">
      <g transform="translate(333 365) scale(0.33)">
        <path stroke-width="3.6" transform="${joint(0, 90)}" d="${pedestal}"/>
        <path stroke-width="3.6" d="${cap(bigJoint)}"/>
        <g transform="${joint(0, -82)}">
          <path stroke-width="3.6" d="${upperTube}"/>
          <g transform="${joint(upperArm, -36)}">
            <path stroke-width="3.6" d="${cap(bigJoint)}"/>
            <path stroke-width="3.6" d="${foreTube}"/>
            <g transform="${joint(forearm, -62)}">
              <path stroke-width="3.6" d="${cap(smallJoint)}"/>
              <path stroke-width="3.6" d="${wrist}"/>
              <g transform="${joint(wristLength, -90)}">
                <path stroke-width="3.6" d="${flange}"/>
                <g transform="${joint(flangeLength, 0)}">
                  <path stroke-width="4.4" d="${palm}${finger}"/>
                  <path stroke-width="4.4" transform="scale(1 -1)" d="${finger}"/>
                </g>
              </g>
            </g>
          </g>
        </g>
      </g>
    </svg>`;
