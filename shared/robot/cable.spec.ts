import { expect, test } from '@playwright/test';
import { dot, hypotenuseOf, minus, unit, type Vector } from '../../robot/matrix.ts';
import { createRobot } from '../../robot/robot.ts';
import { raysFrom } from './beam.ts';
import { createCable, obstaclesAt } from './cable.ts';
import { look, type Spot } from './camera.ts';
import type { Etching } from './etching.ts';
import { besideScreen, lookingAt } from './places.ts';
import { standWith } from './stand.ts';

const frame = 1 / 60;
const reducedFrame = 9;
const cableRadius = 0.008;
const screens = [
  { name: 'phone', width: 390, height: 844, scale: 0.8, across: 0.96 },
  { name: 'desktop', width: 1440, height: 900, scale: 0.88, across: 0.86 },
] as const;

const viewOf = ({ width, height, scale, across }: (typeof screens)[number]) =>
  look({
    width,
    height,
    sharpness: 1,
    pixelsPerMeter: height * scale,
    foot: { x: width * across, y: height * 1.14 },
  });

const stage = (screen: (typeof screens)[number]) => {
  const view = viewOf(screen);
  const robot = createRobot(standWith('laser', besideScreen(view)));
  const cable = createCable([]);
  const step = (spot: Spot) => {
    const size = screen.width * 0.25;
    const box = { left: spot.x - size / 2, top: spot.y - size / 2, width: size, height: size };
    const etching = { box: () => box } as unknown as Etching;
    robot.moveTowards({ ...lookingAt(view, etching, view.toWorld(spot)), grip: 0 }, frame);
    const links = robot.links();
    return { links, ...cable.pull(links, frame) };
  };
  return { view, robot, cable, step };
};

const spotsOn = ({ width, height }: (typeof screens)[number]): readonly Spot[] =>
  [0.2, 0.75, 0.45].flatMap((down) =>
    [0.2, 0.7].map((along) => ({ x: width * along, y: height * down })),
  );

const lengthOf = (places: readonly Vector[]): number =>
  places.slice(1).reduce((sum, to, index) => {
    const from = places[index];
    return sum + (from ? hypotenuseOf(minus(to, from)) : 0);
  }, 0);

const sharpestTurn = (places: readonly Vector[]): number => {
  const ways = places.slice(1).map((to, index) => unit(minus(to, places[index] ?? to)));
  const turns = ways.slice(1).map((way, index) => dot(way, ways[index] ?? way));
  return (Math.acos(Math.min(...turns)) * 180) / Math.PI;
};

const depthInside = (place: Vector, obstacle: ReturnType<typeof obstaclesAt>[number]): number => {
  const along = minus(obstacle.to, obstacle.from);
  const reached = dot(minus(place, obstacle.from), along) / dot(along, along);
  const share = Math.min(Math.max(reached, 0), 1);
  const [x, y, z] = minus(minus(place, obstacle.from), along);
  const closest: Vector = [
    x + along[0] * (1 - share),
    y + along[1] * (1 - share),
    z + along[2] * (1 - share),
  ];
  return obstacle.radius + cableRadius - hypotenuseOf(closest);
};

for (const screen of screens) {
  test(`the laser's cable keeps its length, bends gently and stays off the arm, on a ${screen.name}`, () => {
    const { cable, step } = stage(screen);
    const worst = { longest: 0, shortest: 9, turn: 0, inside: 0 };
    for (const spot of spotsOn(screen)) {
      for (let time = 0; time < 1.5; time += frame) {
        const { links } = step(spot);
        const loops = cable.places();
        const total = loops.reduce((sum, loop) => sum + lengthOf(loop), 0);
        worst.longest = Math.max(worst.longest, total);
        worst.shortest = Math.min(worst.shortest, total);
        worst.turn = Math.max(worst.turn, ...loops.map(sharpestTurn));
        const obstacles = obstaclesAt(links);
        const free = loops.flatMap((loop) => loop.slice(2, -2));
        const depths = free.flatMap((place) => obstacles.map((each) => depthInside(place, each)));
        worst.inside = Math.max(worst.inside, ...depths);
      }
    }
    expect(worst.longest / worst.shortest, 'how far it stretches').toBeLessThan(1.04);
    expect(worst.turn, 'degrees between two pieces').toBeLessThan(60);
    expect(worst.inside, 'meters inside the arm').toBeLessThan(0.002);
  });

  test(`the laser's cable comes to rest after the arm does, on a ${screen.name}`, () => {
    const { step } = stage(screen);
    for (const spot of spotsOn(screen)) {
      let last = step(spot);
      for (let time = 0; time < 2.5; time += frame) {
        last = step(spot);
      }
      expect(last.isStill, `still at ${spot.x}, ${spot.y}`).toBe(true);
    }
  });
}

test(`the laser's cable hangs still at once when motion is reduced`, () => {
  const { robot, cable, step } = stage(screens[1]);
  for (const spot of spotsOn(screens[1])) {
    step(spot);
    const links = robot.links();
    cable.pull(links, reducedFrame);
    const hanging = cable.places();
    expect(cable.pull(links, frame).isStill, `still at ${spot.x}, ${spot.y}`).toBe(true);
    expect(cable.places()).toEqual(hanging);
  }
});

test('the laser steers its beam through the lens, and never from beside it', () => {
  const { view, robot, step } = stage(screens[1]);
  const spot = { x: 500, y: 400 };
  for (let time = 0; time < 2; time += frame) {
    step(spot);
  }
  const lens = view.toScreen(robot.hand().tip);
  const rays = raysFrom(view, robot.hand(), [{ x: 350, y: 300 }, spot, { x: 650, y: 500 }]);
  const starts = new Set(rays.map(({ from }) => `${from.x} ${from.y}`));
  expect(starts.size).toBe(3);
  for (const { from } of rays) {
    expect(Math.hypot(from.x - lens.x, from.y - lens.y)).toBeLessThan(0.06 * view.pixelsPerMeter);
  }
});
