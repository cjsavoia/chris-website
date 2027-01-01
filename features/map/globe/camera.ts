import type { Vector } from '../../../robot/matrix.ts';
import type { Spot } from '../../../shared/robot/camera.ts';
import { cross, dot, lensAt, mix, type Position, positionOf, radians } from './sphere.ts';

export type Frame = {
  readonly width: number;
  readonly height: number;
  readonly isPhone: boolean;
  readonly covered?: number;
};
export type Aim = { readonly center: Position; readonly zoom: number };
export type Camera = Frame & {
  readonly zoom: number;
  readonly away: number;
  readonly scale: number;
  readonly eye: Vector;
  readonly matrix: readonly number[];
  readonly axes: { readonly aside: Vector; readonly ahead: Vector; readonly towards: Vector };
  readonly toScreen: (at: Vector, height?: number) => Spot | undefined;
  readonly onGround: (x: number, y: number) => Vector;
  readonly hold: (ground: Vector, spot: Spot) => Position;
  readonly toGround: (spot: Spot) => Vector | undefined;
  readonly drag: (x: number, y: number) => Position;
};

const tilt = { far: 42, land: 50, city: 30 } as const;
const heading = { far: 70, levelAt: 4 } as const;
const close = { from: 4, to: 80 } as const;
const inCity = { from: 80, to: 1200 } as const;
const distance = 1.6;
const lens = { usual: 1.95, phone: 2.57, tall: 0.9 } as const;
const lower = 0.05;
const aside = { usual: 0.2, phone: 0 } as const;
const flatFrom = 12;
const clip = { near: 0.1, far: 6 } as const;
const northernmost = 78;

const share = (zoom: number, from: number, to: number): number =>
  Math.min(Math.max(Math.log(zoom / from) / Math.log(to / from), 0), 1);

const closeness = (zoom: number): number => share(zoom, close.from, close.to);

const leanAt = (zoom: number): number =>
  (tilt.far +
    (tilt.land - tilt.far) * closeness(zoom) +
    (tilt.city - tilt.land) * share(zoom, inCity.from, inCity.to)) *
  radians;

const axesAt = ({ center, zoom }: Aim) => {
  const { right, up, towards } = lensAt(center);
  const turned = heading.far * radians * (1 - share(zoom, 1, heading.levelAt));
  const ahead = mix([up, Math.cos(turned)], [right, Math.sin(turned)]);
  return { ahead, aside: cross(ahead, towards), towards };
};

const isHidden = (at: Vector, eye: Vector, isFlat: boolean): boolean => {
  if (isFlat) {
    return dot(at, eye) < 0.5;
  }
  const sight = mix([at, 1], [eye, -1]);
  const along = -dot(eye, sight) / dot(sight, sight);
  const nearest = mix([eye, 1], [sight, Math.min(along, 1)]);
  return along < 0.995 && dot(nearest, nearest) < 0.998;
};

export const aimCamera = (aim: Aim, frame: Frame): Camera => {
  const { zoom } = aim;
  const { width, height, isPhone, covered = 0 } = frame;
  const raise = lower + covered / height;
  const axes = axesAt(aim);
  const { towards, ahead } = axes;
  const nearness = closeness(zoom);
  const lean = leanAt(zoom);
  const away = distance / zoom;
  const eye = mix([towards, 1 + away * Math.cos(lean)], [ahead, -away * Math.sin(lean)]);
  const forward = mix([towards, -Math.cos(lean)], [ahead, Math.sin(lean)]);
  const over = cross(axes.aside, forward);
  const scale = Math.max(width / 2, (height / 2) * lens.tall) * (isPhone ? lens.phone : lens.usual);
  const [wide, tall] = [(2 * scale) / width, (2 * scale) / height];
  const slide = (isPhone ? aside.phone : aside.usual) * nearness;
  const near = away * clip.near;
  const deep = (clip.far + near) / (clip.far - near);
  const start = (-2 * clip.far * near) / (clip.far - near);
  const row = (right: number, up: number, depth: number) => [
    right * wide - slide * depth,
    up * tall + raise * depth,
    depth * deep,
    depth,
  ];
  const column = (index: 0 | 1 | 2) => row(axes.aside[index], over[index], forward[index]);
  const [x = 0, y = 0, z = 0, w = 0] = row(
    -dot(axes.aside, eye),
    -dot(over, eye),
    -dot(forward, eye),
  );

  const toGround = ({ x: across, y: down }: Spot): Vector | undefined => {
    const sight = mix(
      [forward, 1],
      [axes.aside, ((2 * across) / width - 1 + slide) / wide],
      [over, (1 - (2 * down) / height - raise) / tall],
    );
    const [long, half, rest] = [dot(sight, sight), dot(eye, sight), dot(eye, eye) - 1];
    const inside = half * half - long * rest;
    return inside < 0 ? undefined : mix([eye, 1], [sight, (-half - Math.sqrt(inside)) / long]);
  };

  return {
    ...frame,
    zoom,
    away,
    scale,
    eye,
    axes,
    matrix: [...column(0), ...column(1), ...column(2), x, y, z + start, w],
    toScreen: (at, up = 0) => {
      const place = mix([at, 1 + 0.002 / zoom + up]);
      const sight = mix([place, 1], [eye, -1]);
      const depth = dot(sight, forward);
      if (depth <= 0 || isHidden(place, eye, zoom > flatFrom)) {
        return undefined;
      }
      return {
        x: (width / 2) * (1 + (dot(sight, axes.aside) * wide) / depth - slide),
        y: (height / 2) * (1 - (dot(sight, over) * tall) / depth - raise),
      };
    },
    onGround: (x1, y1) =>
      mix([axes.aside, x1], [ahead, y1], [towards, Math.sqrt(Math.max(1 - x1 * x1 - y1 * y1, 0))]),
    toGround,
    hold: (ground, spot) => {
      const under = toGround(spot);
      return positionOf(under ? mix([towards, 1], [ground, 1], [under, -1]) : towards);
    },
    drag: (x1, y1) => {
      const reach = away / scale;
      const moved = mix(
        [towards, 1],
        [axes.aside, -x1 * reach],
        [ahead, (y1 * reach) / Math.cos(lean)],
      );
      const { longitude, latitude } = positionOf(moved);
      return {
        longitude,
        latitude: Math.min(Math.max(latitude, -northernmost), northernmost),
      };
    },
  };
};
