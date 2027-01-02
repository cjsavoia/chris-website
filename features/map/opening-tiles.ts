import { aimCamera } from './globe/camera.ts';
import { stopOver } from './globe/fit.ts';
import { onSphere, positionOf } from './globe/sphere.ts';
import { clearnessOf } from './globe/street-view.ts';
import { layers } from './globe/tiles.ts';
import { type Area, areas, places, towns } from './groups.ts';

const screens = [
  { width: 390, height: 425, isPhone: true, above: 84 },
  { width: 430, height: 600, isPhone: true, above: 84 },
  { width: 800, height: 800, isPhone: false },
  { width: 1300, height: 1000, isPhone: false },
] as const;
const steps = 24;

const tilesOf = ({ name }: Area): readonly string[] => {
  const inside = [...places, ...towns].filter(({ area }) => area === name).map(onSphere);
  return screens.flatMap((screen) => {
    const { center, radius } = stopOver(inside, false, screen);
    const camera = aimCamera({ center, zoom: radius }, screen);
    if (clearnessOf(camera, layers.main) === 0) {
      return [];
    }
    return Array.from({ length: (steps + 1) ** 2 }, (_, index) => {
      const [x, y] = [index % (steps + 1), Math.floor(index / (steps + 1))];
      const spot = { x: (x / steps) * screen.width, y: (y / steps) * screen.height };
      const ground = camera.toGround(spot);
      if (!ground) {
        return [];
      }
      const { longitude, latitude } = positionOf(ground);
      return `${Math.floor(longitude / layers.main.size)}_${Math.floor(latitude / layers.main.size)}`;
    }).flat();
  });
};

export const openingTiles: readonly string[] = [...new Set(areas.flatMap(tilesOf))].toSorted();

if (import.meta.main) {
  console.log(openingTiles.join(' '));
}
