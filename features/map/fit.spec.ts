import { expect, test } from '../../shared/test.ts';
import { aimCamera } from './globe/camera.ts';
import { stopOver } from './globe/fit.ts';
import { crowdOf, onSphere } from './globe/sphere.ts';
import { isHalfway } from './globe/street-view.ts';
import { groups } from './groups.ts';

const screens = {
  phone: { width: 390, height: 425, isPhone: true, above: 72 },
  'small phone': { width: 320, height: 364, isPhone: true, above: 72 },
  desktop: { width: 1030, height: 800, isPhone: false, above: 0 },
} as const;
const zoomButtons = 60;

for (const [name, frame] of Object.entries(screens)) {
  test(`every city opens with its places in view, on a ${name}`, () => {
    const lost = groups
      .filter(({ places }) => places.length > 0)
      .filter(({ places }) => {
        const all = places.map(({ latitude, longitude }) => onSphere({ latitude, longitude }));
        const { center, radius } = stopOver(all, false, frame);
        const { toScreen } = aimCamera({ center, zoom: radius }, frame);
        return crowdOf(all).some((place) => {
          const { x, y } = toScreen(place) ?? { x: -1, y: -1 };
          return x < 0 || x > frame.width || y < frame.above || y > frame.height - zoomButtons;
        });
      })
      .map((group) => group.name);
    expect(lost).toEqual([]);
  });

  test(`no city opens halfway between its land and its streets, on a ${name}`, () => {
    const halfway = groups
      .filter(({ places }) => places.length > 0)
      .filter(({ places }) => {
        const all = places.map(({ latitude, longitude }) => onSphere({ latitude, longitude }));
        const { center, radius } = stopOver(all, false, frame);
        return isHalfway(aimCamera({ center, zoom: radius }, frame));
      })
      .map((group) => group.name);
    expect(halfway).toEqual([]);
  });
}
