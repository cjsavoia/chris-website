import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { type Shade, shadeOf } from './shades.ts';

type Color = readonly [number, number, number];

const leastApart = { anyone: 0.19, colorBlind: 0.1 } as const;
const css = readFileSync('shared/base.css', 'utf8');
const views = ['light', 'dark'] as const;

const linear = (part: number): number => {
  const share = part / 255;
  return share <= 0.040_45 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
};

const readColor = (shade: Shade, view: (typeof views)[number]): Color => {
  const both = css.match(new RegExp(`--${shade}: light-dark\\((#\\w{6}), (#\\w{6})\\)`));
  const hex = both?.[view === 'light' ? 1 : 2] ?? '';
  const [red = 0, green = 0, blue = 0] = (hex.slice(1).match(/../g) ?? []).map((part) =>
    linear(Number.parseInt(part, 16)),
  );
  return [red, green, blue];
};

const times = (rows: readonly Color[], [x, y, z]: Color): Color => {
  const [one = 0, two = 0, three = 0] = rows.map(([a, b, c]) => a * x + b * y + c * z);
  return [one, two, three];
};

const eyes: Record<string, readonly Color[]> = {
  'without red cones': [
    [0.152_286, 1.052_583, -0.204_868],
    [0.114_503, 0.786_281, 0.099_216],
    [-0.003_882, -0.048_116, 1.051_998],
  ],
  'without green cones': [
    [0.367_322, 0.860_646, -0.227_968],
    [0.280_085, 0.672_501, 0.047_413],
    [-0.011_82, 0.042_94, 0.968_881],
  ],
};

const perceived = (color: Color): Color => {
  const [long, middle, short] = times(
    [
      [0.412_221_470_8, 0.536_332_536_3, 0.051_445_994_5],
      [0.211_903_498_2, 0.680_699_545_1, 0.107_396_956_6],
      [0.088_302_461_9, 0.281_718_837_6, 0.629_978_700_5],
    ],
    color,
  ).map((cone) => Math.cbrt(Math.max(cone, 0)));
  return times(
    [
      [0.210_454_255_3, 0.793_617_785, -0.004_072_046_8],
      [1.977_998_495_1, -2.428_592_205, 0.450_593_709_9],
      [0.025_904_037_1, 0.782_771_766_2, -0.808_675_766],
    ],
    [long ?? 0, middle ?? 0, short ?? 0],
  );
};

const apart = (one: Color, other: Color): number => {
  const [a, b] = [perceived(one), perceived(other)];
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
};

test('every two colors on the map are easy to tell apart, also for a color-blind visitor', () => {
  const shades = [...new Set(Object.values(shadeOf))];
  const pairs = shades.flatMap((one, index) =>
    shades.slice(index + 1).map((other) => [one, other] as const),
  );
  for (const view of views) {
    for (const [one, other] of pairs.filter((pair) => !pair.includes('stone'))) {
      const [first, second] = [readColor(one, view), readColor(other, view)];
      const name = `${one} and ${other}, ${view}`;
      expect.soft(apart(first, second), name).toBeGreaterThan(leastApart.anyone);
      for (const [eye, rows] of Object.entries(eyes)) {
        expect
          .soft(apart(times(rows, first), times(rows, second)), `${name}, ${eye}`)
          .toBeGreaterThan(leastApart.colorBlind);
      }
    }
  }
});
