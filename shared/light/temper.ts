export type Color = readonly [red: number, green: number, blue: number];

const thickestOxide = 180;

const bareSteel = 0xcd;
const calculated: readonly (readonly [nanometers: number, color: number])[] = [
  [0, 0xcdcdcd],
  [20, 0xb5ad9d],
  [30, 0x9b8762],
  [40, 0x725458],
  [50, 0x475c95],
  [60, 0x5e8ebb],
  [80, 0xadc5d3],
  [120, 0xd3ce8d],
  [130, 0xd6bf58],
  [140, 0xd7a263],
  [150, 0xcf759a],
  [160, 0xaf54bf],
  [170, 0x706dd1],
  [thickestOxide, 0x0097d6],
];

const split = (color: number): Color => [
  ((color >> 16) & 255) / bareSteel,
  ((color >> 8) & 255) / bareSteel,
  (color & 255) / bareSteel,
];

export const oxideColor = (nanometers: number): Color => {
  const thickness = Math.min(Math.max(nanometers, 0), thickestOxide);
  const above = Math.max(
    calculated.findIndex(([step]) => step >= thickness),
    1,
  );
  const [low, lowColor] = calculated[above - 1] ?? [0, 0];
  const [high, highColor] = calculated[above] ?? [thickestOxide, 0];
  const part = (thickness - low) / (high - low);
  const from = split(lowColor);
  const to = split(highColor);
  const mix = (index: 0 | 1 | 2) => from[index] + (to[index] - from[index]) * part;
  return [mix(0), mix(1), mix(2)];
};

export const rampStep = 5;

export const oxideRamp = new Float32Array(
  Array.from({ length: thickestOxide / rampStep + 1 }, (_, index) =>
    oxideColor(index * rampStep).map((part) => part ** 1.6),
  ).flat(),
);
